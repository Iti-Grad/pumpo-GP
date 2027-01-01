import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { Session } from "../models/Session.model.js";
import { ApiError } from "../utils/ApiError.js";
import { NotificationService } from "./notification.service.js";
import { ClientService } from "./client.service.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import crypto from "crypto";
import { sendEmail } from "./email.service.js";
import { disconnectUser } from "../config/socket.js";

// Two tabs, or a retry on a slow phone, can send the same refresh token at once.
// The one that arrives second is still accepted for this long.
const ROTATION_GRACE_MS = 30 * 1000;

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const expiryOf = (token) => new Date(jwt.decode(token).exp * 1000);

/**
 * @description Business logic for Authentication
 */
class AuthService {
    /**
     * @description Sign a user in on one device. Other devices stay signed in.
     */
    static async startSession(user) {
        const sessionId = new mongoose.Types.ObjectId();
        const refreshToken = user.generateRefreshToken(sessionId);
        const refreshExpiresAt = expiryOf(refreshToken);
        await Session.create({
            _id: sessionId,
            userId: user._id,
            tokenHash: sha256(refreshToken),
            expiresAt: refreshExpiresAt
        });
        return { accessToken: user.generateAccessToken(), refreshToken, refreshExpiresAt };
    }

    /**
     * @description Save the user and sign them out on every device. Sessions end after the save, so
     * nobody can sign in with the old password in between.
     */
    static async signOutEverywhere(user) {
        user.revokeTokens();
        await user.save({ validateBeforeSave: false });
        await Session.deleteMany({ userId: user._id });
        disconnectUser(user._id);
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

        const user = await User.create({
            email,
            username,
            password,
            role: "Customer",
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

        await this.sendVerificationEmail(user, displayName);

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
     * @description Email a new verification link. A failed email never fails the request:
     * the user can ask for another one.
     */
    static async sendVerificationEmail(user, displayName = user.username) {
        const verificationToken = crypto.randomBytes(32).toString("hex");
        await User.updateOne({ _id: user._id }, {
            emailVerificationToken: sha256(verificationToken),
            emailVerificationExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        });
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
                email: user.email,
                subject: "Verify Your Email Address",
                message: `Hi ${displayName}, please verify your email by clicking: ${verificationUrl}`,
                html: htmlContent
            });
        } catch (error) {
            console.error("Email sending failed:", error.message);
        }
    }

    /**
     * @description Send the verification link again. Says nothing about whether the account exists.
     */
    static async resendVerification(email) {
        const user = await User.findOne({ email: email.toLowerCase(), isDeleted: { $ne: true } });
        if (user && !user.isEmailVerified) await this.sendVerificationEmail(user);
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
        const hashedToken = sha256(cleanToken);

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
        await this.tellCoachAboutNewClient(user);

        return true;
    }

    /**
     * @description A client has proved their email address and now waits for the coach.
     * A failed notification never fails the sign-up.
     */
    static async tellCoachAboutNewClient(user) {
        if (user.role !== "Customer") return;
        try {
            const coachId = await ClientService.getCoachId();
            if (!coachId) return;
            const profile = await Profile.findOne({ userId: user._id }).select("fullName").lean();
            await NotificationService.sendNotification(
                coachId,
                user._id,
                "USER_REGISTERED",
                "New client waiting",
                `${profile?.fullName || user.username} joined and is waiting for activation.`,
                { customerId: user._id }
            );
        } catch (error) {
            console.error("New client notification failed:", error.message);
        }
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

        // Checked after the password, so only the account's owner learns about it
        if (!user.isEmailVerified) {
            throw new ApiError(403, "Please verify your email address before logging in", [{ code: "EMAIL_NOT_VERIFIED" }]);
        }

        const session = await this.startSession(user);
        const loggedInUser = await User.findById(user._id).populate("profile");

        return { user: loggedInUser, ...session };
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
            .select("+password +emailVerificationToken +emailVerificationExpiry +passwordResetToken +passwordResetExpiry");

        if (user) {
            if (!user.isEmailVerified) {
                // Someone registered this email without proving they own it. Google has now
                // proved who does, so everything the first person could log in with is removed.
                user.password = undefined;
                user.emailVerificationToken = undefined;
                user.emailVerificationExpiry = undefined;
                user.passwordResetToken = undefined;
                user.passwordResetExpiry = undefined;
                await this.signOutEverywhere(user);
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
        await this.tellCoachAboutNewClient(created);
        return created;
    }

    /**
     * @description Sign out the device that holds this refresh token. Other devices stay signed in.
     */
    static async logout(refreshToken) {
        try {
            const { _id, sid } = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
            if (sid) await Session.deleteOne({ _id: sid, userId: _id });
        } catch (error) {
            if (!(error instanceof jwt.JsonWebTokenError)) throw error;
            // A missing, invalid or expired token has no session left to end
        }
    }

    /**
     * @description Exchange a refresh token for a new access token and a new refresh token
     */
    static async refreshAccessToken(oldRefreshToken) {
        let decodedToken;
        try {
            decodedToken = jwt.verify(oldRefreshToken, process.env.REFRESH_TOKEN_SECRET);
        } catch {
            throw new ApiError(401, "Invalid refresh token");
        }

        const user = await User.findById(decodedToken._id).select("+isDeleted");
        if (!user || !decodedToken.sid) {
            throw new ApiError(401, "Invalid refresh token");
        }
        if (user.isDeleted) {
            throw new ApiError(403, "This account has been deactivated");
        }
        if (user.isRestricted) {
            throw new ApiError(403, `This account is restricted. Reason: ${user.restrictionReason || "Violation of Terms"}`);
        }

        const oldHash = sha256(oldRefreshToken);
        const owned = { _id: decodedToken.sid, userId: user._id };
        const refreshToken = user.generateRefreshToken(decodedToken.sid);
        const refreshExpiresAt = expiryOf(refreshToken);

        // One atomic step, so only one of several simultaneous requests replaces the token
        const rotated = await Session.findOneAndUpdate(
            { ...owned, tokenHash: oldHash },
            { tokenHash: sha256(refreshToken), previousTokenHash: oldHash, rotatedAt: new Date(), expiresAt: refreshExpiresAt }
        );
        if (rotated) {
            return { accessToken: user.generateAccessToken(), refreshToken, refreshExpiresAt };
        }

        const session = await Session.findOne(owned);
        if (session?.previousTokenHash === oldHash && Date.now() - session.rotatedAt < ROTATION_GRACE_MS) {
            // Another request already received the new refresh token; the browser has it
            return { accessToken: user.generateAccessToken() };
        }

        // An old token came back: it may have been copied, so this session is no longer trusted
        await Session.deleteOne(owned);
        throw new ApiError(401, "Refresh token is expired or used");
    }

    /**
     * @description Change the password, sign out every device, and sign this one in again
     */
    static async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findById(userId).select("+password");
        if (!user.password) {
            throw new ApiError(400, "This account signs in with Google. Use \"Forgot password\" to set a password.");
        }
        // 400, not 401: the login itself is fine, so the browser must not try to refresh it
        if (!await user.isPasswordCorrect(currentPassword)) {
            throw new ApiError(400, "Current password is incorrect");
        }
        if (currentPassword === newPassword) {
            throw new ApiError(400, "The new password must be different from the current one");
        }

        user.password = newPassword;
        await this.signOutEverywhere(user);
        return await this.startSession(user);
    }

    /**
     * @description A one-time link for choosing a new password, valid for 1 hour
     */
    static async createPasswordLink(user) {
        const resetToken = crypto.randomBytes(32).toString("hex");
        user.passwordResetToken = sha256(resetToken);
        user.passwordResetExpiry = Date.now() + 60 * 60 * 1000;
        await user.save({ validateBeforeSave: false });
        return `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password?token=${resetToken}`;
    }

    /**
     * @description Generate reset token and email password reset link
     */
    static async forgotPassword(email) {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            // Return true to avoid user enumeration
            return true;
        }

        const resetUrl = await this.createPasswordLink(user);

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

        try {
            await sendEmail({
                email: user.email,
                subject: "Password Reset Request",
                message: `Hi, reset your password by clicking: ${resetUrl}`,
                html: htmlContent
            });
        } catch (error) {
            // Failing here would tell a stranger that this account exists
            console.error("Email sending failed:", error.message);
        }
        
        return true;
    }

    /**
     * @description Reset password using secure reset token
     */
    static async resetPassword(token, newPassword) {
        if (!token) {
            throw new ApiError(400, "Reset token is required");
        }

        const hashedToken = sha256(token);

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpiry: { $gt: new Date() }
        }).select("+password +passwordResetToken +passwordResetExpiry");

        if (!user) {
            throw new ApiError(400, "Invalid or expired reset token");
        }

        user.password = newPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpiry = undefined;
        user.isEmailVerified = true; // the link was sent to this address, which proves who owns it
        await this.signOutEverywhere(user);
        return true;
    }
}

export { AuthService };
