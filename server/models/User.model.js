import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const addressSchema = new Schema({
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    isDefault: { type: Boolean, default: false }
});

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
        phoneNumber: {
            type: String
        },
        fullName: {
            type: String,
            required: true,
            trim: true
        },
        password: {
            type: String,
            // Password is only required for standard login
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true,
            index: true
        },
        avatar: {
            type: String
        },
        role: {
            type: String,
            enum: ["Customer", "Coach", "Admin"],
            default: "Customer"
        },
        coachId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            index: true
        },
        addresses: [addressSchema],
        refreshToken: {
            type: String
        },
        isEmailVerified: {
            type: Boolean,
            default: false
        },
        emailVerificationToken: String,
        emailVerificationExpiry: Date,
        passwordResetToken: String,
        passwordResetExpiry: Date,
        age: { type: Number },
        weight: { type: Number }, // in kg
        height: { type: Number }, // in cm
        gender: { type: String, enum: ["Male", "Female", "Other"] },
        medicalConditions: { type: String },
        goals: { type: String },
        isDeleted: {
            type: Boolean,
            default: false,
            select: false // Hide by default for security
        },
        isRestricted: {
            type: Boolean,
            default: false
        },
        restrictionReason: String
    },
    {
        timestamps: true,
        toJSON: {
            transform: function (doc, ret) {
                if (ret.createdAt) {
                    ret.createdAtReadable = new Date(ret.createdAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    });
                }
                if (ret.updatedAt) {
                    ret.updatedAtReadable = new Date(ret.updatedAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    });
                }
                return ret;
            }
        }
    }
);

userSchema.plugin(mongoosePaginate);
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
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

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    );
};

export const User = mongoose.model("User", userSchema);
