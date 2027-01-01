import { addDays, dayOf, today, weekdayOf, weekOf } from "./days.js";

/** A day follows the nutrition plan when its calories are this close to the target: 10% above or below. */
export const CALORIE_MARGIN = 0.1;

const percent = (done, planned) => (planned ? Math.round((done * 100) / planned) : null);
const average = (values) => {
    const known = values.filter((value) => value !== null);
    return known.length ? Math.round(known.reduce((sum, value) => sum + value, 0) / known.length) : null;
};
const scores = ({ trained, sessions, followed, mealDays }) => {
    const workout = percent(trained, sessions);
    const nutrition = percent(followed, mealDays);
    return { workout, nutrition, overall: average([workout, nutrition]) };
};

const toDays = (plan) => ({
    ...plan,
    from: dayOf(plan.publishedAt),
    to: [plan.endDate, plan.archivedAt].filter(Boolean).map(dayOf).sort()[0] ?? "9999",
    weekdays: new Set(plan.exercises?.map((exercise) => exercise.day)),
});

/** The plan a client had to follow on a day. On the day a plan is published, the one before it still counts. */
const planOn = (plans, day, hasLog) =>
    plans.find((plan) => plan.from < day && day <= plan.to)
    ?? (hasLog ? plans.find((plan) => plan.from === day) : undefined);

/**
 * How well a client followed their plans between two days. Nothing is stored, so it is always
 * recalculated from the plans and logs of exactly these days.
 *
 * - Workouts are counted per week (Monday to Sunday): a planned workout done on another day of the
 *   same week counts, and extra workouts do not make up for another week.
 * - A day is only expected from a client who had a plan and a subscription.
 * - Today, and the first and last day of a subscription, count only when something was logged.
 *
 * @param {Object} data workoutPlans and nutritionPlans (published, newest first), periods [{start, end}],
 *   trainingDays (Set of days), caloriesByDay (Map of day to calories)
 */
export const calculateAdherence = ({ from, to, workoutPlans, nutritionPlans, periods, trainingDays, caloriesByDay }) => {
    const workouts = workoutPlans.map(toDays);
    const nutrition = nutritionPlans.map(toDays);
    const access = periods.map(({ start, end }) => ({ from: dayOf(start), to: dayOf(end) }));
    const now = today();
    const weeks = new Map();

    for (let day = from; day <= to && day <= now; day = addDays(day, 1)) {
        const key = weekOf(day);
        if (!weeks.has(key)) weeks.set(key, { week: key, sessions: 0, trainedDays: 0, mealDays: 0, followed: 0 });
        const week = weeks.get(key);

        const fullDay = day < now && access.some((period) => period.from < day && day < period.to);
        const partOfDay = access.some((period) => period.from <= day && day <= period.to);
        const isExpected = (hasLog) => fullDay || (partOfDay && hasLog);

        const trained = trainingDays.has(day);
        if (trained) week.trainedDays += 1;
        if (isExpected(trained) && planOn(workouts, day, trained)?.weekdays.has(weekdayOf(day))) week.sessions += 1;

        const calories = caloriesByDay.get(day);
        const target = isExpected(Boolean(calories)) && planOn(nutrition, day, Boolean(calories))?.targetCalories;
        if (target) {
            week.mealDays += 1;
            if (calories && Math.abs(calories - target) <= target * CALORIE_MARGIN) week.followed += 1;
        }
    }

    const counted = [...weeks.values()].map(({ trainedDays, ...week }) => ({ ...week, trained: Math.min(trainedDays, week.sessions) }));
    const total = { trained: 0, sessions: 0, followed: 0, mealDays: 0 };
    for (const week of counted) for (const key of Object.keys(total)) total[key] += week[key];

    return { ...scores(total), ...total, weeks: counted.map((week) => ({ ...week, ...scores(week) })) };
};
