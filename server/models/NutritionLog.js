import mongoose, { Schema } from "mongoose";

const nutritionLogSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    meals: [{
        mealName: String,
        foods: [String],
        calories: Number,
        protein: Number,
        carbs: Number,
        fat: Number
    }],
    totalDailyCalories: Number
}, { timestamps: true });

export const NutritionLog = mongoose.model("NutritionLog", nutritionLogSchema);