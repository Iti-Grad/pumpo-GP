import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";
import { faker } from "@faker-js/faker";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import { User } from "../models/User.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { Notification } from "../models/Notification.model.js";
import Payment from "../models/Payment.model.js";

dotenv.config();

// ── Credentials (use these to log in) ──────────────────────────────────────
const COACH_EMAIL = "coach@pumpo.com";
const COACH_PASSWORD = "Coach@1234";

// ── Helpers ─────────────────────────────────────────────────────────────────
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

const EXERCISES = ["Bench Press", "Squat", "Deadlift", "Pull Ups", "Overhead Press", "Barbell Row", "Leg Press", "Bicep Curl", "Tricep Dip"];
const GOALS = ["Weight Loss", "Muscle Gain", "General Fitness", "Marathon Training", "Body Recomposition"];
const CONDITIONS = ["None", "Mild Asthma", "Previous knee injury", "Lower back pain", "None", "None"];
const NOTIFICATION_TYPES = ["WORKOUT_COMPLETED", "NUTRITION_LOG_SUBMITTED", "CHECKIN_SUBMITTED", "PAYMENT_RECEIVED", "WORKOUT_LOG_SUBMITTED"];

// ── Clear previous coach seed data ──────────────────────────────────────────
const clearCoachData = async (coachId, customerIds) => {
    await WorkoutLog.deleteMany({ coachId });
    await NutritionLog.deleteMany({ coachId });
    await AdherenceScore.deleteMany({ coachId });
    await Payment.deleteMany({ coachId });
    await Notification.deleteMany({ recipientId: coachId });
    await User.deleteMany({ _id: { $in: customerIds } });
};

// ── Factories ────────────────────────────────────────────────────────────────
const makeWorkoutLog = (userId, coachId, date) => ({
    userId,
    coachId,
    date,
    exercises: Array.from({ length: rnd(3, 6) }).map(() => ({
        exerciseName: pick(EXERCISES),
        sets: rnd(3, 5),
        reps: rnd(5, 12),
        weight: rnd(20, 140),
        notes: faker.lorem.sentence(),
    })),
    overallNotes: faker.lorem.sentence(),
    status: pick(["pending", "pending", "reviewed"]),
});

const makeNutritionLog = (userId, coachId, date) => {
    const meals = Array.from({ length: rnd(3, 5) }).map(() => ({
        mealName: pick(["Breakfast", "Lunch", "Dinner", "Snack"]),
        foods: [faker.food.ingredient(), faker.food.ingredient()],
        calories: rnd(300, 800),
        protein: rnd(20, 50),
        carbs: rnd(30, 100),
        fat: rnd(10, 30),
    }));
    return {
        userId,
        coachId,
        date,
        meals,
        totalDailyCalories: meals.reduce((s, m) => s + m.calories, 0),
        status: pick(["pending", "pending", "reviewed"]),
    };
};

const makeAdherenceScore = (userId, coachId, weeksAgo) => ({
    userId,
    coachId,
    weekStartDate: daysAgo(weeksAgo * 7),
    workoutAdherence: rnd(55, 100),
    nutritionAdherence: rnd(55, 100),
    aiFeedback: faker.lorem.sentence(),
});

const makePayment = (userId, coachId, daysBack) => ({
    userId,
    coachId,
    amount: rnd(80, 220),
    paymentMethod: pick(["Stripe", "PayPal", "Bank Transfer"]),
    status: pick(["completed", "completed", "completed", "pending", "failed"]),
    transactionId: faker.string.uuid(),
    createdAt: daysAgo(daysBack),
});

const makeNotification = (coachId, senderId, daysBack) => ({
    recipientId: coachId,
    senderId,
    type: pick(NOTIFICATION_TYPES),
    content: pick([
        "Your client completed a workout session.",
        "A client submitted their nutrition log.",
        "New check-in submitted — review required.",
        "Payment received from a client.",
        "A client logged their weekly workout.",
    ]),
    isRead: false,
    createdAt: daysAgo(daysBack),
});

// ── Main seeder ──────────────────────────────────────────────────────────────
const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("🚀 Connected to MongoDB...");

        // 1. Upsert coach
        let coach = await User.findOne({ email: COACH_EMAIL });
        const existingCustomerIds = coach
            ? (await User.find({ coachId: coach._id }).select("_id")).map((u) => u._id)
            : [];

        if (coach) {
            await clearCoachData(coach._id, existingCustomerIds);
            console.log("🧹 Cleared previous coach seed data.");
        } else {
            coach = await User.create({
                fullName: "Alex Carter",
                email: COACH_EMAIL,
                username: "coach_alex",
                password: COACH_PASSWORD,
                phoneNumber: faker.phone.number(),
                role: "Coach",
                isEmailVerified: true,
                age: 34,
                gender: "Male",
            });
            console.log("👨‍🏫 Coach account created.");
        }

        // 2. Seed 10 customers linked to this coach
        console.log("👥 Seeding 10 customers...");
        const customers = [];
        for (let i = 0; i < 10; i++) {
            const firstName = faker.person.firstName();
            const lastName = faker.person.lastName();
            const customer = await User.create({
                fullName: `${firstName} ${lastName}`,
                email: faker.internet.email({ firstName, lastName }).toLowerCase(),
                username: faker.internet.username({ firstName, lastName }).toLowerCase() + rnd(10, 99),
                password: "customer123",
                phoneNumber: faker.phone.number(),
                role: "Customer",
                coachId: coach._id,
                isEmailVerified: true,
                age: rnd(18, 45),
                weight: rnd(60, 110),
                height: rnd(155, 195),
                gender: pick(["Male", "Female"]),
                goals: pick(GOALS),
                medicalConditions: pick(CONDITIONS),
            });
            customers.push(customer);
        }

        // 3. Seed workout + nutrition logs (last 14 days)
        console.log("🏋️  Seeding workout & nutrition logs...");
        for (const customer of customers) {
            const logDays = rnd(5, 12);
            for (let d = 0; d < logDays; d++) {
                const date = daysAgo(rnd(0, 14));
                await WorkoutLog.create(makeWorkoutLog(customer._id, coach._id, date));
                await NutritionLog.create(makeNutritionLog(customer._id, coach._id, date));
            }
        }

        // 4. Seed adherence scores (last 4 weeks per customer)
        console.log("📊 Seeding adherence scores...");
        for (const customer of customers) {
            for (let w = 0; w < 4; w++) {
                await AdherenceScore.create(makeAdherenceScore(customer._id, coach._id, w));
            }
        }

        // 5. Seed payments (last 60 days)
        console.log("💳 Seeding payments...");
        for (const customer of customers) {
            for (let p = 0; p < rnd(2, 4); p++) {
                await Payment.create(makePayment(customer._id, coach._id, rnd(0, 60)));
            }
        }

        // 6. Seed unread notifications for the coach
        console.log("🔔 Seeding notifications...");
        for (let n = 0; n < 8; n++) {
            const sender = pick(customers);
            await Notification.create(makeNotification(coach._id, sender._id, rnd(0, 7)));
        }

        console.log("\n✅ Coach seeder done!");
        console.log("─────────────────────────────────");
        console.log(`  Coach email    : ${COACH_EMAIL}`);
        console.log(`  Coach password : ${COACH_PASSWORD}`);
        console.log(`  Customers      : ${customers.length}`);
        console.log("─────────────────────────────────\n");

        process.exit(0);
    } catch (error) {
        console.error("❌ Coach seeder failed:", error);
        process.exit(1);
    }
};

seed();
