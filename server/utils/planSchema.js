import { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "./SchemaHelper.js";

export const PLAN_STATUSES = ["draft", "active", "archived"];

/**
 * What workout and nutrition plans have in common. A client has at most one draft and one active
 * plan of each kind. A draft is only for the coach. Once published, the content never changes:
 * a change is a new version, so an old training log always matches the plan it was based on.
 */
export const createPlanSchema = (content) => {
    const schema = new Schema({
        customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: true, trim: true },
        description: String,
        ...content,
        status: { type: String, enum: PLAN_STATUSES, default: "draft" },
        version: Number, // 1, 2, 3… for each client, given when the plan is published
        startDate: Date,
        endDate: Date,
        publishedAt: Date,
        archivedAt: Date
    }, { timestamps: true });

    for (const status of ["draft", "active"]) {
        schema.index({ customerId: 1 }, { name: `one_${status}`, unique: true, partialFilterExpression: { status } });
    }
    schema.index({ customerId: 1, version: -1 });
    applyGlobalTransform(schema);
    schema.plugin(mongoosePaginate);
    return schema;
};
