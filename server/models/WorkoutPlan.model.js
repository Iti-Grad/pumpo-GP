import mongoose, { Schema } from "mongoose";
import { createPlanSchema } from "../utils/planSchema.js";

const planExerciseSchema = new Schema({
    exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise" },
    // Copied from the library when the plan is saved, so later library changes do not alter a plan
    exerciseName: { type: String, required: true },
    nameAr: String,
    mediaUrl: String,
    day: String,
    sets: Number,
    reps: String,
    targetWeight: Number,
    rpe: Number,
    notes: String
});

export const WorkoutPlan = mongoose.model("WorkoutPlan", createPlanSchema({ exercises: [planExerciseSchema] }));
