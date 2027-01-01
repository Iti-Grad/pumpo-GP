import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { NotificationService } from "./notification.service.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sendEmail } from "./email.service.js";

/**
 * @description Business logic for Authentication
 */
class AuthService {
    /**
     * @description Generate Access and Refresh Tokens
     */
    static async generateAccessAndRefreshTokens(userId) {
        try {
            const user = await User.findById(userId);
            const accessToken = user.generateAccessToken();
            const refreshToken = user.generateRefreshToken();

            user.refreshToken = refreshToken;
            await user.save({ validateBeforeSave: false });

            return { accessToken, refreshToken };
        } catch (error) {
            throw new ApiError(500, "Something went wrong while generating tokens");
        }
    }

    /**
     * @description Register a new user
     */
    static async registerUser({ fullName, email, username, password, phoneNumber }) {
        const existedUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (existedUser) {
            throw new ApiError(409, "User with email or username already exists");
        }

        // Generate email verification token
        const verificationToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto.createHash("sha256").update(verificationToken).digest("hex");

        const user = await User.create({
            email,
            username,
            password,
            role: "Customer",
            emailVerificationToken: hashedToken,
            emailVerificationExpiry: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        });

        await Profile.create({
            userId: user._id,
            fullName: fullName || username,
            phoneNumber
        });

        const createdUser = await User.findById(user._id).select("-password -refreshToken").populate("profile");

        if (!createdUser) {
            throw new ApiError(500, "Something went wrong while registering the user");
        }

        const displayName = createdUser.profile?.fullName || createdUser.username;

        // Trigger USER_REGISTERED Notification to Admins
        await NotificationService.sendNotification(
            "admins",
            user._id,
            "USER_REGISTERED",
            "New User Registration",
            `${fullName || username} joined the platform.`,
            { userId: user._id, role: user.role }
        );

        // Send verification email
        const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;

        try {
            const htmlContent = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <h2 style="color: #333; text-align: center;">Welcome to Our Platform!</h2>
                    <p style="font-size: 16px; color: #555;">Hi ${displayName},</p>
                    <p style="font-size: 16px; color: #555;">Thank you for registering. To complete your sign-up, please verify your email address by clicking the button below:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationUrl}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Verify Email Address</a>
                    </div>
                    <p style="font-size: 14px; color: #888;">If the button doesn't work, you can also click the link below or copy and paste it into your browser:</p>
                    <p style="font-size: 14px; color: #007bff; word-break: break-all;">${verificationUrl}</p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="font-size: 12px; color: #aaa; text-align: center;">If you didn't create an account, you can safely ignore this email.</p>
                </div>
            `;

            await sendEmail({
                email: createdUser.email,
                subject: "Verify Your Email Address",
                message: `Hi ${displayName}, please verify your email by clicking: ${verificationUrl}`,
                html: htmlContent
            });
        } catch (error) {
            console.error("Email sending failed:", error.message);
        }

        return {
            _id: createdUser._id,
            username: createdUser.username,
            email: createdUser.email,
            fullName: displayName,
            phoneNumber: createdUser.profile?.phoneNumber,
            role: createdUser.role,
            isEmailVerified: createdUser.isEmailVerified,
            createdAt: createdUser.createdAt,
        };
    }

    /**
     * @description Verify email using token
     */
    static async verifyEmail(token) {
        if (!token) {
            throw new ApiError(400, "Verification token is required");
        }

        // Trim token to avoid issues with copy-pasting whitespace
        const cleanToken = token.trim();
        const hashedToken = crypto.createHash("sha256").update(cleanToken).digest("hex");

        const user = await User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpiry: { $gt: new Date() }
        }).select("+emailVerificationToken +emailVerificationExpiry");

        if (!user) {
            console.error("No user found with this token or token has expired.");
            throw new ApiError(400, "Invalid or expired verification token");
        }

        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpiry = undefined;

        await user.save({ validateBeforeSave: false });

        return true;
    }

    /**
     * @description Login user
     */
    static async loginUser({ email, username, phoneNumber, password }) {
        // Find user by email, username, or phone (phone lives in Profile, not User)
        const orClauses = [];
        if (email) orClauses.push({ email });
        if (username) orClauses.push({ username });
        if (phoneNumber) {
            const phoneProfile = await Profile.findOne({ phoneNumber }).select("userId").lean();
            if (phoneProfile) orClauses.push({ _id: phoneProfile.userId });
        }
        if (!orClauses.length) throw new ApiError(400, "Provide email, username, or phone number");
        const user = await User.findOne({ $or: orClauses }).select("+isDeleted +password");

        const isPasswordValid = user ? await user.isPasswordCorrect(password) : false;

        if (!user || !isPasswordValid) {
            throw new ApiError(401, "Invalid user credentials");
        }

        // Check if user is deleted or restricted
        if (user.isDeleted) {
            throw new ApiError(403, "This account has been deactivated");
        }

        if (user.isRestricted) {
            throw new ApiError(403, `This account is restricted. Reason: ${user.restrictionReason || "Violation of Terms"}`);
        }

        const { accessToken, refreshToken } = await this.generateAccessAndRefreshTokens(user._id);

        const loggedInUser = await User.findById(user._id).select("-password -refreshToken").populate("profile");

        return { user: loggedInUser, accessToken, refreshToken };
    }

    /**
     * @description Find, link or create the account for a Google sign-in
     * @param {object} googleProfile - Profile object from passport-google-oauth20
     */
    static async findOrCreateGoogleUser(googleProfile) {
        const existing = await User.findOne({ googleId: googleProfile.id });
        if (existing) return existing;

        const email = googleProfile.emails?.[0]?.value;
        if (!email || googleProfile._json?.email_verified === false) {
            throw new ApiError(401, "Your Google account does not have a verified email");
        }
        const avatar = googleProfile.photos?.[0]?.value;

        const user = await User.findOne({ email: email.toLowerCase() })
            .select("+password +refreshToken +emailVerificationToken +emailVerificationExpiry +passwordResetToken +passwordResetExpiry");

        if (user) {
            if (!user.isEmailVerified) {
                // Someone registered this email without proving they own it. Google has now
                // proved who does, so everything the first person could log in with is removed.
                user.password = undefined;
                user.emailVerificationToken = undefined;
                user.emailVerificationExpiry = undefined;
                user.passwordResetToken = undefined;
                user.passwordResetExpiry = undefined;
                user.revokeTokens();
                user.isEmailVerified = true;
            }
            user.googleId = googleProfile.id;
            await user.save({ validateBeforeSave: false });

            if (avatar) {
                await Profile.findOneAndUpdate(
                    { userId: user._id },
                    { $set: { avatar } },
                    { upsert: true }
                );
            }
            return user;
        }

        const username = googleProfile.displayName.replace(/\s+/g, "").toLowerCase() + Math.floor(Math.random() * 1000);
        const created = await User.create({
            email,
            username,
            googleId: googleProfile.id,
            isEmailVerified: true, // Google has already verified this email
        });
        await Profile.create({ userId: created._id, fullName: googleProfile.displayName, avatar });
        return created;
    }

    /**
     * @description Logout user
     */
    static async logoutUser(userId) {
        await User.findByIdAndUpdate(
            userId,
            {
                $unset: {
                    refreshToken: 1 // remove refresh token from db
                }
            },
            {
                new: true
            }
        );
    }

    /**
     * @description Refresh Access Token
     */
    static async refreshAccessToken(oldRefreshToken) {
        try {
            const decodedToken = jwt.verify(
                oldRefreshToken,
                process.env.REFRESH_TOKEN_SECRET
            );

            const user = await User.findById(decodedToken?._id).select("+isDeleted +refreshToken");

            if (!user) {
                throw new ApiError(401, "Invalid refresh token");
            }

            if (user.isDeleted) {
                throw new ApiError(403, "This account has been deactivated");
            }

            if (user.isRestricted) {
                throw new ApiError(403, `This account is restricted. Reason: ${user.restrictionReason || "Violation of Terms"}`);
            }

            if (oldRefreshToken !== user?.refreshToken) {
                throw new ApiError(401, "Refresh token is expired or used");
            }

            const { accessToken, refreshToken: newRefreshToken } = await this.generateAccessAndRefreshTokens(user._id);

            return { accessToken, refreshToken: newRefreshToken };
        } catch (error) {
            throw new ApiError(401, error?.message || "Invalid refresh token");
        }
    }

    /**
     * @description Generate reset token and email password reset link
     */
    static async forgotPassword(email) {
        const user = await User.findOne({ email });
        if (!user) {
            // Return true to avoid user enumeration
            return true;
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

        user.passwordResetToken = hashedToken;
        user.passwordResetExpiry = Date.now() + 1 * 60 * 60 * 1000; // 1 hour

        await user.save({ validateBeforeSave: false });

        const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

        const htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                <h2 style="color: #333; text-align: center;">Reset Your Password</h2>
                <p style="font-size: 16px; color: #555;">Hi,</p>
                <p style="font-size: 16px; color: #555;">You requested a password reset. Please click the button below to reset your password:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" style="background-color: #f44336; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Reset Password</a>
                </div>
                <p style="font-size: 14px; color: #888;">This link will expire in 1 hour.</p>
            </div>
        `;

        await sendEmail({
            email: user.email,
            subject: "Password Reset Request",
            message: `Hi, reset your password by clicking: ${resetUrl}`,
            html: htmlContent
        });
        
        return true;
    }

    /**
     * @description Reset password using secure reset token
     */
    static async resetPassword(token, newPassword) {
        if (!token) {
            throw new ApiError(400, "Reset token is required");
        }

        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpiry: { $gt: new Date() }
        }).select("+password +refreshToken +passwordResetToken +passwordResetExpiry");

        if (!user) {
            throw new ApiError(400, "Invalid or expired reset token");
        }

        user.password = newPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpiry = undefined;
        user.revokeTokens();

        await user.save();
        return true;
    }
}

export { AuthService };
