import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const planMealSchema = new Schema({
    mealName: { type: String, required: true },
    time: { type: String },
    foods: [{ type: String, required: true }],
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
});

const nutritionPlanSchema = new Schema({
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: String,
    meals: [planMealSchema],
    targetCalories: { type: Number, required: true },
    targetProtein: Number,
    targetCarbs: Number,
    targetFats: Number,
    targetWater: Number,
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true, index: true },
    status: {
        type: String,
        enum: ["active", "completed", "cancelled"],
        default: "active",
        index: true
    }
}, { timestamps: true });

// Compound index for retrieval of customer active plans
nutritionPlanSchema.index({ customerId: 1, status: 1 });
// Compound index for coach roster lookups
nutritionPlanSchema.index({ coachId: 1, customerId: 1 });

applyGlobalTransform(nutritionPlanSchema);
nutritionPlanSchema.plugin(mongoosePaginate);

export const NutritionPlan = mongoose.model("NutritionPlan", nutritionPlanSchema);
