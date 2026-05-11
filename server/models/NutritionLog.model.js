import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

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
    status: {
        type: String,
        enum: ["pending", "reviewed"],
        default: "pending",
        index: true
    }
}, {
    timestamps: true,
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
    }
});

nutritionLogSchema.plugin(mongoosePaginate);

export const NutritionLog = mongoose.model("NutritionLog", nutritionLogSchema);