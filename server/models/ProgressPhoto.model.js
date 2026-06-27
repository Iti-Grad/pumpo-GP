import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const progressPhotoSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    frontImage: { type: String, required: true },
    sideImage: { type: String, required: true },
    backImage: { type: String, required: true },
    date: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

// Compound index for timeline feed queries
progressPhotoSchema.index({ userId: 1, date: -1 });

applyGlobalTransform(progressPhotoSchema);
progressPhotoSchema.plugin(mongoosePaginate);

export const ProgressPhoto = mongoose.model("ProgressPhoto", progressPhotoSchema);
