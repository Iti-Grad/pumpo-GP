import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const postSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },
        imageUrl: {
            type: String,
            default: null
        },
        likes: {
            type: [{ type: Schema.Types.ObjectId, ref: "User" }],
            default: []
        },
        visibility: {
            type: String,
            enum: ["public", "private"],
            default: "public"
        }
    },
    { timestamps: true }
);

applyGlobalTransform(postSchema);
postSchema.plugin(mongoosePaginate);

export const Post = mongoose.model("Post", postSchema);
