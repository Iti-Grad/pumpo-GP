import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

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
    overallNotes: String,
    status: {
        type: String,
        enum: ["pending", "reviewed"],
        default: "pending",
        index: true,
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
}, { timestamps: true });

workoutLogSchema.plugin(mongoosePaginate);

export const WorkoutLog = mongoose.model("WorkoutLog", workoutLogSchema);