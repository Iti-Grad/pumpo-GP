import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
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
            enum: ["Customer", "Coach", "Admin"],
            default: "Customer"
        },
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
        timestamps: true
    }
);

applyGlobalTransform(userSchema);

userSchema.virtual("profile", {
    ref: "Profile",
    localField: "_id",
    foreignField: "userId",
    justOne: true
});

userSchema.virtual("fullName").get(function() {
    return this.profile?.fullName;
});

userSchema.virtual("phoneNumber").get(function() {
    return this.profile?.phoneNumber;
});

userSchema.virtual("avatar").get(function() {
    return this.profile?.avatar;
});

userSchema.virtual("coachId").get(function() {
    return this.profile?.coachId;
});

userSchema.virtual("addresses").get(function() {
    return this.profile?.addresses || [];
});

// Configure schemas to serialize virtuals
userSchema.set("toJSON", { 
    virtuals: true,
    transform: userSchema.get("toJSON")?.transform 
});
userSchema.set("toObject", { virtuals: true });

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
