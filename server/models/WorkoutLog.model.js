import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const workoutLogSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    date: { type: Date, default: Date.now, index: true },
    exercises: [{
        exerciseName: { type: String, required: true },
        sets: Number,
        reps: Number,
        weight: Number,
        notes: String
    }],
    overallNotes: String,
    status: {
        type: String,
        enum: ["pending", "reviewed"],
        default: "pending",
        index: true
    }
}, { timestamps: true });

workoutLogSchema.index({ userId: 1, date: -1 });

applyGlobalTransform(workoutLogSchema);

workoutLogSchema.plugin(mongoosePaginate);

export const WorkoutLog = mongoose.model("WorkoutLog", workoutLogSchema);