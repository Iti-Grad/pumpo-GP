import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const connectionSchema = new Schema(
    {
        requesterId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        receiverId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending"
        }
    },
    { timestamps: true }
);

// Prevent duplicate requests between the same two users
connectionSchema.index({ requesterId: 1, receiverId: 1 }, { unique: true });

applyGlobalTransform(connectionSchema);
connectionSchema.plugin(mongoosePaginate);

export const Connection = mongoose.model("Connection", connectionSchema);
