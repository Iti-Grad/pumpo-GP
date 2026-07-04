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

export const createWorkoutPlanFactory = (customerId, coachId) => {
    return {
        customerId,
        coachId,
        title: faker.helpers.arrayElement(["Hypertrophy Routine", "Strength Phase A", "Push/Pull/Legs Splits"]),
        description: faker.lorem.paragraph(),
        exercises: [
            { exerciseName: "Squats", sets: 4, reps: "8-10", targetWeight: 100, notes: "Warm up properly" },
            { exerciseName: "Bench Press", sets: 4, reps: "6-8", targetWeight: 80, notes: "Touch chest" },
            { exerciseName: "Barbell Rows", sets: 3, reps: "10-12", targetWeight: 60 },
            { exerciseName: "Lat Pulldown", sets: 3, reps: "12", targetWeight: 55 }
        ],
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: "active"
    };
};

export const createNutritionPlanFactory = (customerId, coachId) => {
    return {
        customerId,
        coachId,
        title: faker.helpers.arrayElement(["Clean Bulking diet", "Maintenance Phase", "Fat Loss Plan"]),
        description: faker.lorem.paragraph(),
        meals: [
            { mealName: "Breakfast", foods: ["4 Eggs", "100g Oats", "1 Banana"], calories: 700, protein: 40, carbs: 80, fat: 20 },
            { mealName: "Lunch", foods: ["200g Chicken Breast", "150g Rice", "Broccoli"], calories: 650, protein: 55, carbs: 60, fat: 15 },
            { mealName: "Dinner", foods: ["150g Salmon", "120g Sweet Potatoes", "Salad"], calories: 600, protein: 35, carbs: 50, fat: 25 }
        ],
        targetCalories: 1950,
        targetProtein: 130,
        targetCarbs: 190,
        targetFats: 60,
        targetWater: 3,
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: "active"
    };
};

export const createPlanFactory = (customerId, coachId, workoutPlanId, nutritionPlanId) => {
    return {
        customerId,
        coachId,
        workoutPlanId,
        nutritionPlanId,
        title: faker.helpers.arrayElement(["Summer Shred 2026", "Off-Season Bulk", "Recomp Protocol"]),
        goal: faker.helpers.arrayElement(["Lose 5kg", "Gain 3kg muscle", "Improve conditioning"]),
        plannedSessions: getRandomNumber(12, 20),
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: "active",
        isActive: true
    };
};

export const createProgressPhotoFactory = (userId, coachId, date = new Date()) => {
    // Use Lorem Picsum with a stable seed so each photo set has distinct but real images
    const seed = faker.string.alphanumeric(10);
    return {
        userId,
        coachId,
        frontImage: `https://picsum.photos/seed/${seed}f/400/600`,
        sideImage:  `https://picsum.photos/seed/${seed}s/400/600`,
        backImage:  `https://picsum.photos/seed/${seed}b/400/600`,
        date
    };
};

export const createCheckInFactory = (userId, coachId, progressPhotoId = null, weekStartDate = new Date()) => {
    return {
        userId,
        coachId,
        weekStartDate,
        weight: faker.number.float({ min: 60, max: 120, multipleOf: 0.1 }),
        energyLevel: faker.number.int({ min: 5, max: 10 }),
        mood: faker.helpers.arrayElement(["Energetic", "Tired", "Motivated", "Stressed", "Happy"]),
        notes: faker.lorem.sentence(),
        progressPhotoId
    };
};

export const createAIAnalysisFactory = (checkInId, userId) => {
    const workoutAdherence = getRandomNumber(60, 100);
    const nutritionAdherence = getRandomNumber(60, 100);
    const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);
    return {
        checkInId,
        userId,
        workoutAdherence,
        nutritionAdherence,
        adherenceScore,
        summary: faker.lorem.paragraph(),
        strengths: ["Great compliance with training schedule", "Logged daily macros consistently"],
        weaknesses: ["Water intake is slightly below the daily target"],
        recommendations: [
            {
                category: "hydration",
                title: "Increase Water Intake",
                reason: "Water intake is slightly below the daily target.",
                action: "Increase water intake during training sessions.",
                priority: "medium"
            },
            {
                category: "nutrition",
                title: "Maintain Caloric Targets",
                reason: "Consistent adherence score.",
                action: "Keep the same caloric targets for next week.",
                priority: "low"
            }
        ],
        workoutAdjustment: "Keep current training volume",
        nutritionAdjustment: "Keep current calorie targets",
        riskLevel: faker.helpers.arrayElement(["low", "medium"]),
        generatedAt: new Date()
    };
};

export const createAdherenceScoreFactory = (userId, coachId, checkInId = null, weekStartDate = new Date()) => {
    const workoutAdherence = getRandomNumber(60, 100);
    const nutritionAdherence = getRandomNumber(60, 100);
    const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);
    return {
        userId,
        coachId,
        checkInId,
        weekStartDate,
        workoutAdherence,
        nutritionAdherence,
        adherenceScore,
        feedback: faker.lorem.sentence()
    };
};
