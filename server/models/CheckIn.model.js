import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const checkInSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    weekStartDate: { type: Date, required: true, index: true },
    weight: { type: Number, required: true },
    energyLevel: { type: Number, min: 1, max: 10, required: true },
    mood: String,
    notes: String,
    progressPhotoId: { type: Schema.Types.ObjectId, ref: "ProgressPhoto" }
}, { timestamps: true });

// Compound indexes for fast lookups
checkInSchema.index({ userId: 1, createdAt: -1 });
checkInSchema.index({ coachId: 1, createdAt: -1 });
// Compound unique index to prevent duplicate checkins for a single user in a specific week
checkInSchema.index({ userId: 1, weekStartDate: 1 }, { unique: true });

applyGlobalTransform(checkInSchema);
checkInSchema.plugin(mongoosePaginate);

export const CheckIn = mongoose.model("CheckIn", checkInSchema);
