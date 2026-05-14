import mongoose, { Schema } from "mongoose";

const knowledgeBaseSchema = new Schema({
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    fileUrl: { type: String, required: true },
    category: { type: String, enum: ["Nutrition", "Training", "General"] }
}, { timestamps: true ,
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
    }});

export const KnowledgeBase = mongoose.model("KnowledgeBase", knowledgeBaseSchema);