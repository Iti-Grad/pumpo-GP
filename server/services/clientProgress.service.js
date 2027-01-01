import { CheckIn } from "../models/CheckIn.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import Payment from "../models/Payment.model.js";
import { Subscription } from "../models/Subscription.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { calculateAdherence } from "../utils/adherence.js";
import { addDays, between, countDays, dayOf, today, weekOf } from "../utils/days.js";

const sum = (items, value) => items.reduce((total, item) => total + (value(item) || 0), 0);
const mean = (items, value) => (items.length ? Math.round(sum(items, value) / items.length) : null);

const volumeOf = (log) => sum(log.exercises, (e) => (e.sets || 0) * (e.reps || 0) * (e.weight || 0));

/** One entry for each day with food: water alone is not food */
const foodByDay = (logs) => {
    const days = new Map();
    for (const log of logs) {
        const calories = sum(log.meals, (m) => m.calories) || log.totalDailyCalories || 0;
        if (!calories) continue;
        const day = dayOf(log.date);
        const entry = days.get(day) ?? { day, calories: 0, protein: 0 };
        entry.calories += calories;
        entry.protein += sum(log.meals, (m) => m.protein);
        days.set(day, entry);
    }
    return days;
};

class ClientProgressService {
    /**
     * @description Everything about a client's progress between two days, both included, calculated from
     * the records of those days only. Without days it covers the last 30.
     */
    static async getProgress(userId, { from = addDays(today(), -29), to = today() } = {}) {
        const published = { customerId: userId, publishedAt: { $ne: null } };
        const [workoutLogs, nutritionLogs, checkIns, workoutPlans, nutritionPlans, payments, subscription] = await Promise.all([
            WorkoutLog.find({ userId, ...between("date", { from, to }) }).select("date exercises").sort("date").lean(),
            NutritionLog.find({ userId, ...between("date", { from, to }) }).select("date meals totalDailyCalories").lean(),
            CheckIn.find({ userId, ...between("createdAt", { from, to }) }).select("weight createdAt").sort("createdAt").lean(),
            WorkoutPlan.find(published).select("publishedAt archivedAt endDate exercises.day").sort("-version").lean(),
            NutritionPlan.find(published).select("publishedAt archivedAt endDate targetCalories").sort("-version").lean(),
            Payment.find({ userId, status: "completed" }).select("periodStart periodEnd").lean(),
            Subscription.findOne({ customerId: userId }).lean()
        ]);

        const food = foodByDay(nutritionLogs);
        const workouts = workoutLogs.map((log) => ({ day: dayOf(log.date), volume: volumeOf(log) }));
        const trainingDays = new Set(workouts.map((workout) => workout.day));
        const weights = checkIns.map((checkIn) => ({ day: dayOf(checkIn.createdAt), weight: checkIn.weight }));

        // One point for each day, or for each week when there would be too many
        const unit = countDays(from, to) <= 31 ? "day" : "week";
        const pointOf = unit === "day" ? (day) => day : weekOf;
        const points = [];
        for (let day = pointOf(from); day <= to; day = addDays(day, unit === "day" ? 1 : 7)) {
            const trained = workouts.filter((workout) => pointOf(workout.day) === day);
            const eaten = [...food.values()].filter((entry) => pointOf(entry.day) === day);
            points.push({ day, workouts: trained.length, volume: sum(trained, (w) => w.volume), calories: mean(eaten, (e) => e.calories) });
        }

        const eatenDays = [...food.values()];
        const [first, last] = [weights[0], weights.at(-1)];
        return {
            from,
            to,
            days: countDays(from, to),
            unit,
            adherence: calculateAdherence({
                from, to, workoutPlans, nutritionPlans, trainingDays,
                caloriesByDay: new Map(eatenDays.map((entry) => [entry.day, entry.calories])),
                periods: [
                    ...payments.map((payment) => ({ start: payment.periodStart, end: payment.periodEnd })),
                    ...(subscription ? [{ start: subscription.startDate, end: subscription.endDate }] : [])
                ]
            }),
            workouts: { total: workouts.length, volume: sum(workouts, (w) => w.volume) },
            nutrition: { days: eatenDays.length, calories: mean(eatenDays, (e) => e.calories), protein: mean(eatenDays, (e) => e.protein) },
            weight: {
                points: weights,
                latest: last?.weight ?? null,
                change: weights.length > 1 ? Math.round((last.weight - first.weight) * 10) / 10 : null
            },
            points
        };
    }
}

export { ClientProgressService };
