import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "../config/db.js";

import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import Payment from "../models/Payment.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { Exercise } from "../models/Exercise.model.js";
import { ExerciseService } from "../services/exercise.service.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { AIAnalysis } from "../models/AIAnalysis.model.js";
import { PlanAdjustment } from "../models/PlanAdjustment.model.js";
import { Session } from "../models/Session.model.js";
import { Notification } from "../models/Notification.model.js";
import { SubscriptionPackage } from "../models/SubscriptionPackage.model.js";
import { Subscription } from "../models/Subscription.model.js";

import { createUserFactory } from "./factories/user.factory.js";
import {
    createWorkoutLogFactory,
    createNutritionLogFactory,
    createAdherenceScoreFactory,
    createWorkoutPlanFactory,
    createNutritionPlanFactory,
    createProgressPhotoFactory,
    createCheckInFactory,
    createAIAnalysisFactory
} from "./factories/fitness.factory.js";
import { createPaymentFactory } from "./factories/payment.factory.js";
import { createNotificationFactory } from "./factories/notification.factory.js";
import { createSubscriptionPackageFactory, createSubscriptionFactory } from "./factories/subscription.factory.js";

dotenv.config();

const SEED_CONFIG = {
    // Random clients in each state
    CLIENTS: { active: 5, expired: 3, waiting: 3 },
    LOGS_PER_CUSTOMER: 7,       // one week of daily logs
    CHECKIN_WEEKS: 8,            // 8 weeks of check-in history for charts
};

/** Stops the script before it can touch real data. */
const assertSafeToSeed = () => {
    if (process.env.NODE_ENV === "production") {
        console.error("Seeding is not allowed in production: it creates accounts with known passwords.");
        process.exit(1);
    }
    const wipes = !process.argv.includes("--append");
    const isLocal = /^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/pumpo");
    if (wipes && !isLocal && !process.argv.includes("--force")) {
        console.error("This would DELETE ALL DATA in a database that is not on this computer. Add --force only if you are sure.");
        process.exit(1);
    }
};

const clearDatabase = async () => {
    console.log("Clearing existing data...");
    await User.deleteMany({});
    await Profile.deleteMany({});
    await WorkoutLog.deleteMany({});
    await NutritionLog.deleteMany({});
    await AdherenceScore.deleteMany({});
    await Payment.deleteMany({});
    await Notification.deleteMany({});
    await Exercise.deleteMany({});
    await WorkoutPlan.deleteMany({});
    await NutritionPlan.deleteMany({});
    await ProgressPhoto.deleteMany({});
    await CheckIn.deleteMany({});
    await AIAnalysis.deleteMany({});
    await PlanAdjustment.deleteMany({});
    await Session.deleteMany({});
    await SubscriptionPackage.deleteMany({});
    await Subscription.deleteMany({});
    console.log("Database cleared.");
};

/** Returns the Monday (00:00:00 UTC) that is `weeksAgo` weeks before today. */
const getMondayOf = (weeksAgo = 0) => {
    const d = new Date();
    const day = d.getDay(); // 0=Sun … 6=Sat
    const diffToMonday = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diffToMonday - weeksAgo * 7);
    d.setHours(0, 0, 0, 0);
    return new Date(d);
};

/** A subscription with the payment for it. */
const seedSubscription = async (customer, coach, packageDoc, { ended = false } = {}) => {
    const payment = await Payment.create(createPaymentFactory(customer._id, coach._id, packageDoc, { ended }));
    await Subscription.create(createSubscriptionFactory(payment, { ended }));
};

const seed = async () => {
    try {
        await connectDB();
        console.log("Connected to MongoDB for seeding...");

        const append = process.argv.includes("--append");
        if (append) {
            console.log("Append mode — existing data will be kept.");
        } else {
            await clearDatabase();
            // Older test databases have other rules, which would block the current ones
            await Promise.all([User, Subscription, Payment, WorkoutPlan, NutritionPlan, Exercise].map((model) => model.syncIndexes()));
        }

        await ExerciseService.addStarterSet();

        // ── helper: find-or-create a fixed account ────────────────────────────
        // Returns { user, created } — created=false means already existed, skip dependent data
        const findOrCreate = async (data, profileData) => {
            const existing = await User.findOne({ username: data.username });
            if (existing) {
                console.log(`  ${data.username} already exists, skipping.`);
                return { user: existing, created: false };
            }
            const user = await User.create(data);
            await Profile.create({ userId: user._id, ...profileData });
            return { user, created: true };
        };

        // ── 1. The one Coach ────────────────────────────────────────────────────
        console.log("Seeding the Coach...");
        const coachData = createUserFactory({ fullName: "Alex Carter", email: "coach@pumpo.com", username: "coach_alex", role: "Coach" });
        const { user: coach } = await findOrCreate(coachData, {
            fullName: coachData.fullName,
            phoneNumber: coachData.phoneNumber,
            avatar: "https://i.pravatar.cc/150?u=coach_alex"
        });
        if (!await SubscriptionPackage.exists()) {
            await SubscriptionPackage.create([0, 1, 2].map((i) => createSubscriptionPackageFactory(i)));
        }
        const packages = await SubscriptionPackage.find().sort("price");

        // ── 2. Clients: waiting, active and expired ───────────────────────────
        console.log("Seeding clients...");
        const knownCustomerData = createUserFactory({ fullName: "Marcus Chen", email: "client@pumpo.com", username: "marcus_chen", role: "Customer" });
        const { user: knownCustomer, created: knownCustomerCreated } = await findOrCreate(knownCustomerData, {
            fullName: knownCustomerData.fullName,
            phoneNumber: knownCustomerData.phoneNumber,
            age: 29, weight: 82, height: 178, gender: "Male",
            medicalConditions: "None", fitnessGoal: "Muscle Gain",
            avatar: "https://i.pravatar.cc/150?u=marcus_chen"
        });
        if (knownCustomerCreated) {
            await seedCustomerData(knownCustomer, coach);
            await seedSubscription(knownCustomer, coach, packages[0]);
        }

        for (const [state, total] of Object.entries(SEED_CONFIG.CLIENTS)) {
            for (let i = 1; i <= total; i++) {
                // The first expired and the first waiting client have a fixed login
                const fixed = i === 1 && state !== "active" ? { email: `${state}@pumpo.com`, username: `${state}_client` } : {};
                const customerData = createUserFactory({ role: "Customer", ...fixed });
                const { user: customer, created } = await findOrCreate(customerData, {
                    fullName: customerData.fullName,
                    phoneNumber: customerData.phoneNumber,
                    age: customerData.age,
                    weight: customerData.weight,
                    height: customerData.height,
                    gender: customerData.gender,
                    medicalConditions: customerData.medicalConditions,
                    fitnessGoal: customerData.fitnessGoal
                });
                if (!created || state === "waiting") continue;
                await seedCustomerData(customer, coach);
                await seedSubscription(customer, coach, packages[i % packages.length], { ended: state === "expired" });
            }
        }

        console.log("Seeding completed successfully!");
        console.log("Login credentials:");
        console.log("  Coach  → coach@pumpo.com   / password123");
        console.log("  Client → client@pumpo.com  / password123 (active)");
        console.log("           expired@pumpo.com / password123 (subscription ended)");
        console.log("           waiting@pumpo.com / password123 (not activated yet)");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

/** Seeds all fitness data for one client. */
async function seedCustomerData(customer, coach) {
    // Workout + Nutrition Plans
    const workoutPlan = createWorkoutPlanFactory(customer._id);
    const library = new Map((await Exercise.find().lean()).map((e) => [e.name, e]));
    workoutPlan.exercises = await ExerciseService.fillFromLibrary(
        workoutPlan.exercises.map((e) => ({ ...e, exerciseId: library.get(e.exerciseName)?._id }))
    );
    await WorkoutPlan.create(workoutPlan);
    await NutritionPlan.create(createNutritionPlanFactory(customer._id));

    // Daily logs for the past week
    for (let j = 0; j < SEED_CONFIG.LOGS_PER_CUSTOMER; j++) {
        const date = new Date();
        date.setDate(date.getDate() - j);
        await WorkoutLog.create(createWorkoutLogFactory(customer._id, date));
        await NutritionLog.create(createNutritionLogFactory(customer._id, date));
    }

    // Weekly check-ins (8 weeks of history for rich chart data)
    for (let j = 0; j < SEED_CONFIG.CHECKIN_WEEKS; j++) {
        const weekStartDate = getMondayOf(j);

        const photo = await ProgressPhoto.create(createProgressPhotoFactory(customer._id, weekStartDate));
        const checkIn = await CheckIn.create(createCheckInFactory(customer._id, photo._id, weekStartDate));
        await AIAnalysis.create(createAIAnalysisFactory(checkIn._id, customer._id));
        await AdherenceScore.create(createAdherenceScoreFactory(customer._id, checkIn._id, weekStartDate));
    }

    // Notifications
    for (let n = 0; n < 3; n++) {
        await Notification.create(createNotificationFactory(coach._id, customer._id, null, 'Coach'));
    }
    for (let n = 0; n < 3; n++) {
        await Notification.create(createNotificationFactory(customer._id, coach._id, null, 'Customer'));
    }
}

assertSafeToSeed();
seed();
