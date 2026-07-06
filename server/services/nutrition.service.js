import { NutritionLog } from "../models/NutritionLog.model.js";
import { ApiError } from "../utils/ApiError.js";

class NutritionService {
    static async createNutritionLog(data) {
        const todayStart = new Date();
        todayStart.setHours(0,0,0,0);
        const todayEnd = new Date();
        todayEnd.setHours(23,59,59,999);

        const meal = {
            mealName: data.mealName,
            foods: data.foods || [],
            calories: Number(data.totalCalories) || 0,
            protein: Number(data.protein) || 0,
            carbs: Number(data.carbs) || 0,
            fat: Number(data.fats) || 0
        };

        let log = await NutritionLog.findOne({
            userId: data.userId,
            date: { $gte: todayStart, $lte: todayEnd }
        });

        if (log) {
            log.meals.push(meal);
            log.totalDailyCalories = (log.totalDailyCalories || 0) + meal.calories;
            await log.save();
        } else {
            log = await NutritionLog.create({
                userId: data.userId,
                coachId: data.coachId,
                date: new Date(),
                meals: [meal],
                totalDailyCalories: meal.calories,
                status: "pending"
            });
        }

        const addedMeal = log.meals[log.meals.length - 1];
        return {
            _id: addedMeal._id,
            logId: log._id,
            createdAt: log.createdAt || new Date(),
            date: log.date,
            mealName: addedMeal.mealName,
            totalCalories: addedMeal.calories,
            protein: addedMeal.protein,
            carbs: addedMeal.carbs,
            fats: addedMeal.fat,
            userId: log.userId,
            coachId: log.coachId,
            status: log.status
        };
    }

    static async getNutritionLogs(filter = {}, options = {}) {
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 10;
        const logs = await NutritionLog.paginate(filter, { page, limit, sort: { date: -1 }, lean: true });

        if (options.flatten) {
            const flatDocs = [];
            for (const log of logs.docs) {
                for (const meal of log.meals || []) {
                    flatDocs.push({
                        _id: meal._id,
                        logId: log._id,
                        createdAt: log.createdAt,
                        date: log.date,
                        mealName: meal.mealName,
                        totalCalories: meal.calories,
                        protein: meal.protein,
                        carbs: meal.carbs,
                        fats: meal.fat,
                        userId: log.userId,
                        coachId: log.coachId,
                        status: log.status
                    });
                }
            }
            logs.docs = flatDocs;
        }
        return logs;
    }

    static async getNutritionLogById(id) {
        let log = await NutritionLog.findOne({ "meals._id": id }).lean();
        if (log) {
            const meal = log.meals.find(m => m._id.toString() === id.toString());
            return {
                _id: meal._id,
                logId: log._id,
                createdAt: log.createdAt,
                date: log.date,
                mealName: meal.mealName,
                totalCalories: meal.calories,
                protein: meal.protein,
                carbs: meal.carbs,
                fats: meal.fat,
                userId: log.userId,
                coachId: log.coachId,
                status: log.status
            };
        }
        
        log = await NutritionLog.findById(id).lean();
        if (!log) throw new ApiError(404, "Nutrition log not found");
        return log;
    }

    static async updateNutritionLog(id, data) {
        let log = await NutritionLog.findOne({ "meals._id": id });
        if (log) {
            const meal = log.meals.id(id);
            if (meal) {
                if (data.mealName !== undefined) meal.mealName = data.mealName;
                if (data.totalCalories !== undefined) {
                    const diff = Number(data.totalCalories) - (meal.calories || 0);
                    meal.calories = Number(data.totalCalories);
                    log.totalDailyCalories = Math.max(0, (log.totalDailyCalories || 0) + diff);
                }
                if (data.protein !== undefined) meal.protein = Number(data.protein);
                if (data.carbs !== undefined) meal.carbs = Number(data.carbs);
                if (data.fats !== undefined) meal.fat = Number(data.fats);
                await log.save();
                return {
                    _id: meal._id,
                    logId: log._id,
                    createdAt: log.createdAt,
                    date: log.date,
                    mealName: meal.mealName,
                    totalCalories: meal.calories,
                    protein: meal.protein,
                    carbs: meal.carbs,
                    fats: meal.fat,
                    userId: log.userId,
                    coachId: log.coachId,
                    status: log.status
                };
            }
        }

        log = await NutritionLog.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!log) throw new ApiError(404, "Nutrition log not found");
        return log;
    }

    static async deleteNutritionLog(id) {
        let log = await NutritionLog.findOne({ "meals._id": id });
        if (!log) {
            log = await NutritionLog.findById(id);
            if (!log) throw new ApiError(404, "Nutrition log not found");
            await NutritionLog.findByIdAndDelete(id);
            return log;
        }

        const meal = log.meals.id(id);
        if (meal) {
            log.totalDailyCalories = Math.max(0, (log.totalDailyCalories || 0) - (meal.calories || 0));
            log.meals.pull(id);
            if (log.meals.length === 0) {
                await NutritionLog.findByIdAndDelete(log._id);
            } else {
                await log.save();
            }
        }
        return log;
    }
}

export { NutritionService };
