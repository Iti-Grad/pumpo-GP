import mongoose, { Schema } from "mongoose";

const adherenceScoreSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    weekStartDate: { type: Date, required: true },
    workoutAdherence: { type: Number, min: 0, max: 100 },
    nutritionAdherence: { type: Number, min: 0, max: 100 },
    aiFeedback: String
}, {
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
});

export const AdherenceScore = mongoose.model("AdherenceScore", adherenceScoreSchema);