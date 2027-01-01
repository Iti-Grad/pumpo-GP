import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const userSchema = new Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        password: {
            type: String,
            select: false
            // Password is only required for standard login
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true,
            index: true
        },
        role: {
            type: String,
            enum: ["Customer", "Coach"],
            default: "Customer"
        },
        // Access tokens issued before this moment are refused (see isTokenRevoked)
        tokensValidFrom: {
            type: Date
        },
        isEmailVerified: {
            type: Boolean,
            default: false
        },
        emailVerificationToken: { type: String, select: false },
        emailVerificationExpiry: { type: Date, select: false },
        passwordResetToken: { type: String, select: false },
        passwordResetExpiry: { type: Date, select: false },
        isDeleted: {
            type: Boolean,
            default: false,
            select: false // Hide by default for security
        },
        isRestricted: {
            type: Boolean,
            default: false
        },
        restrictionReason: String,
        // Made-up data only: while AI_MODE is "test", AI works for these clients alone
        isTestClient: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// The platform belongs to one coach. The database itself refuses a second one.
userSchema.index(
    { role: 1 },
    { name: "only_one_coach", unique: true, partialFilterExpression: { role: "Coach" } }
);

applyGlobalTransform(userSchema);

userSchema.virtual("profile", {
    ref: "Profile",
    localField: "_id",
    foreignField: "userId",
    justOne: true
});

// Never sent to a browser, even if a query loaded them on purpose
const PRIVATE_FIELDS = [
    "password", "refreshToken", "tokensValidFrom",
    "emailVerificationToken", "emailVerificationExpiry",
    "passwordResetToken", "passwordResetExpiry"
];
const baseTransform = userSchema.get("toJSON")?.transform;

// Configure schemas to serialize virtuals
userSchema.set("toJSON", {
    virtuals: true,
    transform: (doc, ret, options) => {
        const result = baseTransform ? baseTransform(doc, ret, options) : ret;
        for (const field of PRIVATE_FIELDS) delete result[field];
        return result;
    }
});
userSchema.set("toObject", { virtuals: true });

userSchema.plugin(mongoosePaginate);
userSchema.pre("save", async function () {
    if (!this.isModified("password") || !this.password) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
    if (!this.password) return false; // e.g. an account that only uses Google
    return await bcrypt.compare(password, this.password);
};

/** Makes existing access tokens stop working. Use AuthService.signOutEverywhere to end sessions too. */
userSchema.methods.revokeTokens = function () {
    this.tokensValidFrom = new Date();
};

userSchema.methods.isTokenRevoked = function (decodedToken) {
    if (!this.tokensValidFrom) return false;
    // JWT times are whole seconds, so compare whole seconds
    return decodedToken.iat < Math.floor(this.tokensValidFrom.getTime() / 1000);
};
userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            role: this.role
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    );
};

userSchema.methods.generateRefreshToken = function (sessionId) {
    return jwt.sign(
        {
            _id: this._id,
            sid: sessionId,
            jti: crypto.randomUUID() // two tokens made in the same second must differ
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    );
};

export const User = mongoose.model("User", userSchema);
