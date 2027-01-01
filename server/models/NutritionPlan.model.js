import mongoose, { Schema } from "mongoose";
import { createPlanSchema } from "../utils/planSchema.js";

const planMealSchema = new Schema({
    mealName: { type: String, required: true },
    time: { type: String },
    foods: [{ type: String, required: true }],
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
});

export const NutritionPlan = mongoose.model("NutritionPlan", createPlanSchema({
    meals: [planMealSchema],
    targetCalories: Number,
    targetProtein: Number,
    targetCarbs: Number,
    targetFats: Number,
    targetWater: Number
}));
