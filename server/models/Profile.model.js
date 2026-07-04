import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const addressSchema = new Schema({
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    isDefault: { type: Boolean, default: false }
});

const profileSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
        index: true
    },
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    phoneNumber: {
        type: String
    },
    avatar: {
        type: String
    },
    coachId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        index: true
    },
    subscriptionPlan: {
        type: String,
        default: "Free Tier"
    },
    subscriptionStatus: {
        type: String,
        enum: ["active", "inactive", "past_due"],
        default: "inactive"
    },
    addresses: [addressSchema],
    age: { type: Number },
    weight: { type: Number }, // in kg
    height: { type: Number }, // in cm
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    medicalConditions: { type: String },
    fitnessGoal: { type: String },
    bio:             { type: String, maxlength: 1000 },
    experience:      { type: Number },
    certifications:  [{ type: String }],
    specializations: [{ type: String }],
    socialLinks: {
        instagram: { type: String },
        twitter:   { type: String },
        youtube:   { type: String },
        website:   { type: String },
    },
}, {
    timestamps: true
});

applyGlobalTransform(profileSchema);
profileSchema.plugin(mongoosePaginate);

export const Profile = mongoose.model("Profile", profileSchema);
