import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const nutritionLogSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    date: { type: Date, default: Date.now, index: true },
    meals: [{
        mealName: String,
        foods: [String],
        calories: Number,
        protein: Number,
        carbs: Number,
        fat: Number
    }],
    totalDailyCalories: Number,
    water: { type: Number, default: 0 },
    metabolicStrategy: String,
    digestionNotes: String,
    status: {
        type: String,
        enum: ["pending", "reviewed"],
        default: "pending",
        index: true
    }
}, { timestamps: true });

nutritionLogSchema.index({ userId: 1, date: -1 });

applyGlobalTransform(nutritionLogSchema);

nutritionLogSchema.plugin(mongoosePaginate);

export const NutritionLog = mongoose.model("NutritionLog", nutritionLogSchema);