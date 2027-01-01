import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

export const EXERCISE_CATEGORIES = ["strength", "hypertrophy", "mobility", "flexibility", "cardio", "endurance"];
export const MUSCLE_GROUPS = ["chest", "back", "shoulders", "arms", "legs", "glutes", "core", "full_body"];

const exerciseSchema = new Schema({
    name: { type: String, required: true, trim: true },
    nameAr: { type: String, trim: true },
    muscleGroup: { type: String, enum: MUSCLE_GROUPS, required: true },
    category: { type: String, enum: EXERCISE_CATEGORIES, required: true },
    mediaUrl: String, // a link to a video or picture, for example on YouTube
    isArchived: { type: Boolean, default: false }
}, { timestamps: true });

// The same name once in the library, whatever its capitals
exerciseSchema.index(
    { name: 1 },
    { name: "one_per_name", unique: true, collation: { locale: "en", strength: 2 }, partialFilterExpression: { isArchived: false } }
);

applyGlobalTransform(exerciseSchema);

export const Exercise = mongoose.model("Exercise", exerciseSchema);
