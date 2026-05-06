import mongoose, { Schema } from "mongoose";

const knowledgeBaseSchema = new Schema({
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    fileUrl: { type: String, required: true },
    category: { type: String, enum: ["Nutrition", "Training", "General"] }
}, { timestamps: true });

export const KnowledgeBase = mongoose.model("KnowledgeBase", knowledgeBaseSchema);