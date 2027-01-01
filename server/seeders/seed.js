import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "../config/db.js";

import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { KnowledgeBase } from "../models/RAG.model.js";
import Payment from "../models/Payment.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { Plan } from "../models/Plan.model.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { AIAnalysis } from "../models/AIAnalysis.model.js";
import { Notification } from "../models/Notification.model.js";
import { Post } from "../models/Post.model.js";
import { Comment } from "../models/Comment.model.js";
import { Connection } from "../models/Connection.model.js";
import { SubscriptionPackage } from "../models/SubscriptionPackage.model.js";
import { Subscription } from "../models/Subscription.model.js";

import { createUserFactory } from "./factories/user.factory.js";
import {
    createWorkoutLogFactory,
    createNutritionLogFactory,
    createAdherenceScoreFactory,
    createWorkoutPlanFactory,
    createNutritionPlanFactory,
    createPlanFactory,
    createProgressPhotoFactory,
    createCheckInFactory,
    createAIAnalysisFactory
} from "./factories/fitness.factory.js";
import { createPaymentFactory } from "./factories/payment.factory.js";
import { createKnowledgeFactory } from "./factories/knowledge.factory.js";
import { createNotificationFactory } from "./factories/notification.factory.js";
import { createPostFactory, createCommentFactory, createConnectionFactory } from "./factories/community.factory.js";
import { createSubscriptionPackageFactory, createSubscriptionFactory } from "./factories/subscription.factory.js";
import { getRandomNumber } from "./utils.js";

dotenv.config();

const SEED_CONFIG = {
    ADMINS: 1,
    COACHES: 5,
    CUSTOMERS_PER_COACH: 4,
    LOGS_PER_CUSTOMER: 7,       // one week of daily logs
    CHECKIN_WEEKS: 8,            // 8 weeks of check-in history for charts
    PAYMENTS_PER_CUSTOMER: 2,
    KNOWLEDGE_PER_COACH: 3,
    POSTS_PER_USER: 3,
    COMMENTS_PER_POST: 2,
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
    await KnowledgeBase.deleteMany({});
    await Payment.deleteMany({});
    await Notification.deleteMany({});
    await Plan.deleteMany({});
    await WorkoutPlan.deleteMany({});
    await NutritionPlan.deleteMany({});
    await ProgressPhoto.deleteMany({});
    await CheckIn.deleteMany({});
    await AIAnalysis.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    await Connection.deleteMany({});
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

const ensureSubscriptionData = async (customer, coach, packageDoc) => {
    const packageDocToUse = packageDoc
        || await SubscriptionPackage.findOne({ coachId: coach._id })
        || await SubscriptionPackage.create(createSubscriptionPackageFactory(coach._id, 0));

    const existingSubscription = await Subscription.findOne({ customerId: customer._id, coachId: coach._id });
    if (existingSubscription) {
        await Profile.findOneAndUpdate(
            { userId: customer._id },
            {
                $set: {
                    coachId: coach._id,
                    subscriptionStatus: existingSubscription.status === "active" ? "active" : "inactive",
                    subscriptionPlan: packageDocToUse.title
                }
            },
            { upsert: true, new: true }
        );
        return existingSubscription;
    }

    const subscription = await Subscription.create(createSubscriptionFactory(customer._id, coach._id, packageDocToUse));
    const payment = await Payment.create({
        ...createPaymentFactory(customer._id, coach._id),
        status: "completed",
        subscriptionId: subscription._id,
        amount: packageDocToUse.price
    });
    subscription.paymentId = payment._id;
    await subscription.save();

    await Profile.findOneAndUpdate(
        { userId: customer._id },
        {
            $set: {
                coachId: coach._id,
                subscriptionStatus: "active",
                subscriptionPlan: packageDocToUse.title
            }
        },
        { upsert: true, new: true }
    );

    return subscription;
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
        }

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

        // ── 1. Admin ──────────────────────────────────────────────────────────
        console.log("Seeding Admin...");
        const adminData = createUserFactory({ fullName: "System Admin", email: "admin@pumpo.com", username: "admin", role: "Admin" });
        const { user: admin } = await findOrCreate(adminData, { fullName: adminData.fullName, phoneNumber: adminData.phoneNumber });

        // ── 2. Known Coach ────────────────────────────────────────────────────
        console.log("Seeding known Coach account...");
        const knownCoachData = createUserFactory({ fullName: "Alex Carter", email: "coach@pumpo.com", username: "coach_alex", role: "Coach" });
        const { user: knownCoach, created: coachCreated } = await findOrCreate(knownCoachData, {
            fullName: knownCoachData.fullName,
            phoneNumber: knownCoachData.phoneNumber,
            avatar: "https://i.pravatar.cc/150?u=coach_alex"
        });
        const knownCoachPackage = await SubscriptionPackage.findOne({ coachId: knownCoach._id }) || await SubscriptionPackage.create(createSubscriptionPackageFactory(knownCoach._id, 0));
        const coachPackages = new Map([[knownCoach._id.toString(), knownCoachPackage]]);
        if (coachCreated) {
            for (let j = 0; j < SEED_CONFIG.KNOWLEDGE_PER_COACH; j++) {
                await KnowledgeBase.create(createKnowledgeFactory(knownCoach._id));
            }
        }

        // ── 3. Random Coaches ─────────────────────────────────────────────────
        console.log(`Seeding ${SEED_CONFIG.COACHES} random Coaches...`);
        const coaches = [knownCoach];
        for (let i = 0; i < SEED_CONFIG.COACHES; i++) {
            try {
                const coachData = createUserFactory({ role: "Coach" });
                const coach = await User.create(coachData);
                coaches.push(coach);
                await Profile.create({ userId: coach._id, fullName: coachData.fullName, phoneNumber: coachData.phoneNumber });
                for (let j = 0; j < SEED_CONFIG.KNOWLEDGE_PER_COACH; j++) {
                    await KnowledgeBase.create(createKnowledgeFactory(coach._id));
                }

                const packageDoc = await SubscriptionPackage.create(createSubscriptionPackageFactory(coach._id, i));
                coachPackages.set(coach._id.toString(), packageDoc);
            } catch (e) {
                if (e.code === 11000) { console.log("  Duplicate coach skipped."); }
                else throw e;
            }
        }

        // ── 4. Customers ──────────────────────────────────────────────────────
        console.log("Seeding Customers...");
        const allCustomers = [];

        // Known customer for the known coach
        const knownCustomerData = createUserFactory({ fullName: "Marcus Chen", email: "client@pumpo.com", username: "marcus_chen", role: "Customer" });
        const { user: knownCustomer, created: knownCustomerCreated } = await findOrCreate(knownCustomerData, {
            fullName: knownCustomerData.fullName,
            phoneNumber: knownCustomerData.phoneNumber,
            coachId: knownCoach._id,
            age: 29, weight: 82, height: 178, gender: "Male",
            medicalConditions: "None", fitnessGoal: "Muscle Gain",
            avatar: "https://i.pravatar.cc/150?u=marcus_chen"
        });
        allCustomers.push(knownCustomer);
        if (knownCustomerCreated) {
            await seedCustomerData(knownCustomer, knownCoach, coachPackages.get(knownCoach._id.toString()));
        }
        await ensureSubscriptionData(knownCustomer, knownCoach, coachPackages.get(knownCoach._id.toString()));

        // Random customers per coach
        for (const coach of coaches) {
            for (let i = 0; i < SEED_CONFIG.CUSTOMERS_PER_COACH; i++) {
                const customerData = createUserFactory({ role: "Customer" });
                const customer = await User.create(customerData);

                await Profile.create({
                    userId: customer._id,
                    fullName: customerData.fullName,
                    phoneNumber: customerData.phoneNumber,
                    coachId: coach._id,
                    age: customerData.age,
                    weight: customerData.weight,
                    height: customerData.height,
                    gender: customerData.gender,
                    medicalConditions: customerData.medicalConditions,
                    fitnessGoal: customerData.fitnessGoal
                });

                const packageDoc = coachPackages.get(coach._id.toString()) || await SubscriptionPackage.findOne({ coachId: coach._id }) || await SubscriptionPackage.create(createSubscriptionPackageFactory(coach._id, i));
                coachPackages.set(coach._id.toString(), packageDoc);

                // Seed Workout and Nutrition Plans
                const wp = await WorkoutPlan.create(createWorkoutPlanFactory(customer._id, coach._id));
                const np = await NutritionPlan.create(createNutritionPlanFactory(customer._id, coach._id));

                // Seed overarching Plan
                await Plan.create(createPlanFactory(customer._id, coach._id, wp._id, np._id));

                // Seed Daily Logs for each customer
                for (let j = 0; j < SEED_CONFIG.LOGS_PER_CUSTOMER; j++) {
                    const date = new Date();
                    date.setDate(date.getDate() - j);
                    
                    await WorkoutLog.create(createWorkoutLogFactory(customer._id, coach._id, date));
                    await NutritionLog.create(createNutritionLogFactory(customer._id, coach._id, date));
                }

                // Seed weekly check-ins loop (3 weeks of history)
                for (let j = 0; j < 3; j++) {
                    const weekStartDate = new Date();
                    // Normalize to Monday 00:00:00 UTC
                    const day = weekStartDate.getDay();
                    const diff = weekStartDate.getDate() - day + (day === 0 ? -6 : 1) - (j * 7);
                    weekStartDate.setDate(diff);
                    weekStartDate.setHours(0, 0, 0, 0);

                    // 1. Create ProgressPhoto
                    const photo = await ProgressPhoto.create(createProgressPhotoFactory(customer._id, coach._id, weekStartDate));

                    // 2. Create CheckIn linking the progress photo
                    const checkIn = await CheckIn.create(createCheckInFactory(customer._id, coach._id, photo._id, weekStartDate));

                    // 3. Create AI Analysis linking the check-in
                    await AIAnalysis.create(createAIAnalysisFactory(checkIn._id, customer._id));

                    // 4. Create Adherence Score (from coach) linking the check-in
                    await AdherenceScore.create(createAdherenceScoreFactory(customer._id, coach._id, checkIn._id, weekStartDate));
                }

                await ensureSubscriptionData(customer, coach, packageDoc);

                // Seed Payments
                for (let k = 0; k < SEED_CONFIG.PAYMENTS_PER_CUSTOMER; k++) {
                    await Payment.create(createPaymentFactory(customer._id, coach._id));
                }

                // Seed Notifications
                for (let n = 0; n < 3; n++) {
                    await Notification.create(createNotificationFactory(coach._id, customer._id));
                }
            }
        }

        // ── 5. Community Posts & Comments ─────────────────────────────────────
        console.log("Seeding Community posts and comments...");
        const allUsers = [admin, ...coaches, ...allCustomers];
        const posts = [];

        for (const user of allUsers) {
            const postCount = getRandomNumber(1, SEED_CONFIG.POSTS_PER_USER);
            for (let p = 0; p < postCount; p++) {
                // Pick random likers from other users
                const otherUsers = allUsers.filter((u) => u._id.toString() !== user._id.toString());
                const likerCount = getRandomNumber(0, Math.min(8, otherUsers.length));
                const likers = otherUsers.slice(0, likerCount).map((u) => u._id);
                const post = await Post.create(createPostFactory(user._id, likers));
                posts.push(post);
            }
        }

        for (const post of posts) {
            const commentCount = getRandomNumber(1, SEED_CONFIG.COMMENTS_PER_POST);
            const otherUsers = allUsers.filter((u) => u._id.toString() !== post.userId.toString());
            for (let c = 0; c < commentCount && c < otherUsers.length; c++) {
                await Comment.create(createCommentFactory(post._id, otherUsers[c]._id));
            }
        }

        // ── 6. Connections ────────────────────────────────────────────────────
        console.log("Seeding Connections...");
        const connectionPairs = new Set();

        const addConnection = async (a, b, status = "accepted") => {
            const key = [a._id.toString(), b._id.toString()].sort().join("-");
            if (connectionPairs.has(key)) return;
            connectionPairs.add(key);
            await Connection.create(createConnectionFactory(a._id, b._id, status));
        };

        // Coaches connect with each other
        for (let i = 0; i < coaches.length; i++) {
            for (let j = i + 1; j < coaches.length; j++) {
                if (Math.random() > 0.4) {
                    await addConnection(coaches[i], coaches[j], "accepted");
                }
            }
        }

        // Customers of the same coach connect with each other
        for (const coach of coaches) {
            const coachCustomers = allCustomers.filter((_, idx) => idx % coaches.length === coaches.indexOf(coach));
            for (let i = 0; i < coachCustomers.length; i++) {
                for (let j = i + 1; j < coachCustomers.length; j++) {
                    const status = Math.random() > 0.3 ? "accepted" : "pending";
                    await addConnection(coachCustomers[i], coachCustomers[j], status);
                }
            }
        }

        // A few cross-coach customer connections
        for (let i = 0; i < Math.min(10, allCustomers.length); i++) {
            const a = allCustomers[i];
            const b = allCustomers[(i + 3) % allCustomers.length];
            if (a._id.toString() !== b._id.toString()) {
                await addConnection(a, b, "accepted");
            }
        }

        console.log("Seeding completed successfully!");
        console.log("Login credentials:");
        console.log("  Admin  → admin@pumpo.com   / password123");
        console.log("  Coach  → coach@pumpo.com   / password123");
        console.log("  Client → client@pumpo.com  / password123");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

/** Seeds all fitness data for one customer + coach pair. */
async function seedCustomerData(customer, coach, packageDoc) {
    const packageDocToUse = packageDoc || await SubscriptionPackage.findOne({ coachId: coach._id }) || await SubscriptionPackage.create(createSubscriptionPackageFactory(coach._id, 0));

    // Workout + Nutrition Plans
    await WorkoutPlan.create(createWorkoutPlanFactory(customer._id, coach._id));
    await NutritionPlan.create(createNutritionPlanFactory(customer._id, coach._id));

    // Daily logs for the past week
    for (let j = 0; j < SEED_CONFIG.LOGS_PER_CUSTOMER; j++) {
        const date = new Date();
        date.setDate(date.getDate() - j);
        await WorkoutLog.create(createWorkoutLogFactory(customer._id, coach._id, date));
        await NutritionLog.create(createNutritionLogFactory(customer._id, coach._id, date));
    }

    // Weekly check-ins (8 weeks of history for rich chart data)
    for (let j = 0; j < SEED_CONFIG.CHECKIN_WEEKS; j++) {
        const weekStartDate = getMondayOf(j);

        const photo = await ProgressPhoto.create(createProgressPhotoFactory(customer._id, coach._id, weekStartDate));
        const checkIn = await CheckIn.create(createCheckInFactory(customer._id, coach._id, photo._id, weekStartDate));
        await AIAnalysis.create(createAIAnalysisFactory(checkIn._id, customer._id));
        await AdherenceScore.create(createAdherenceScoreFactory(customer._id, coach._id, checkIn._id, weekStartDate));
    }

    await ensureSubscriptionData(customer, coach, packageDocToUse);

    // Payments
    for (let k = 0; k < SEED_CONFIG.PAYMENTS_PER_CUSTOMER; k++) {
        await Payment.create(createPaymentFactory(customer._id, coach._id));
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
