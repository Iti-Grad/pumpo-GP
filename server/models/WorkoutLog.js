import mongoose, { Schema } from "mongoose";

const workoutLogSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    exercises: [{
        exerciseName: { type: String, required: true },
        sets: Number,
        reps: Number,
        weight: Number,
        notes: String
    }],
    overallNotes: String
}, { timestamps: true });

export const WorkoutLog = mongoose.model("WorkoutLog", workoutLogSchema);