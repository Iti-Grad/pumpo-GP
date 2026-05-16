import { faker } from "@faker-js/faker";
import { getRandomNumber } from "../utils.js";

export const createWorkoutLogFactory = (userId, coachId, date = new Date()) => {
    const exercises = Array.from({ length: getRandomNumber(2, 5) }).map(() => ({
        exerciseName: faker.helpers.arrayElement(["Bench Press", "Squat", "Deadlift", "Pull Ups", "Overhead Press", "Barbell Row"]),
        sets: getRandomNumber(3, 5),
        reps: getRandomNumber(5, 12),
        weight: getRandomNumber(20, 150),
        notes: faker.lorem.sentence()
    }));

    return {
        userId,
        coachId,
        date,
        exercises,
        overallNotes: faker.lorem.paragraph(),
        status: faker.helpers.arrayElement(["pending", "reviewed"])
    };
};

export const createNutritionLogFactory = (userId, coachId, date = new Date()) => {
    const meals = Array.from({ length: getRandomNumber(3, 5) }).map(() => ({
        mealName: faker.helpers.arrayElement(["Breakfast", "Lunch", "Dinner", "Snack"]),
        foods: [faker.food.ingredient(), faker.food.ingredient()],
        calories: getRandomNumber(300, 800),
        protein: getRandomNumber(20, 50),
        carbs: getRandomNumber(30, 100),
        fat: getRandomNumber(10, 30)
    }));

    const totalDailyCalories = meals.reduce((sum, m) => sum + m.calories, 0);

    return {
        userId,
        coachId,
        date,
        meals,
        totalDailyCalories,
        status: faker.helpers.arrayElement(["pending", "reviewed"])
    };
};

export const createAdherenceScoreFactory = (userId, coachId, weekStartDate = new Date()) => {
    return {
        userId,
        coachId,
        weekStartDate,
        workoutAdherence: getRandomNumber(60, 100),
        nutritionAdherence: getRandomNumber(60, 100),
        aiFeedback: faker.lorem.sentence()
    };
};
