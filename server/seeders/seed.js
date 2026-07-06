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
import { PlanAdjustment } from "../models/PlanAdjustment.model.js";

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
    await PlanAdjustment.deleteMany({});
    console.log("Database cleared.");
};

const findOrCreate = async (data, profileData) => {
    const existing = await User.findOne({ email: data.email });
    if (existing) {
        console.log(`  User ${data.email} already exists, skipping.`);
        return { user: existing, created: false };
    }
    const user = await User.create(data);
    await Profile.create({ userId: user._id, ...profileData });
    return { user, created: true };
};

const seed = async () => {
    try {
        await connectDB();
        console.log("Connected to MongoDB for seeding...");

        const append = process.argv.includes("--append");
        if (!append) {
            await clearDatabase();
        }

        // ── 1. Admin ──────────────────────────────────────────────────────────
        console.log("Seeding Admin...");
        const adminData = createUserFactory({ fullName: "System Admin", email: "admin@pumpo.com", username: "admin", role: "Admin" });
        const { user: admin } = await findOrCreate(adminData, { fullName: adminData.fullName, phoneNumber: adminData.phoneNumber });

        // ── 2. Coaches ────────────────────────────────────────────────────────
        console.log("Seeding 3 Coaches...");
        const coachConfigs = [
            { fullName: "Alex Carter", email: "coach@pumpo.com", username: "coach_alex" },
            { fullName: "Franz MacGyver", email: "coach2@pumpo.com", username: "coach_franz" },
            { fullName: "Elena Rostova", email: "coach3@pumpo.com", username: "coach_elena" }
        ];

        const coaches = [];
        for (const cfg of coachConfigs) {
            const coachData = createUserFactory({ ...cfg, role: "Coach" });
            const { user: coach } = await findOrCreate(coachData, {
                fullName: coachData.fullName,
                phoneNumber: coachData.phoneNumber,
                avatar: `https://i.pravatar.cc/150?u=${cfg.username}`
            });
            coaches.push(coach);
        }

        // Seed packages for each coach
        console.log("Seeding packages for coaches...");
        const packages = [];
        for (const coach of coaches) {
            const pkg = await SubscriptionPackage.create({
                coachId: coach._id,
                title: "Premium Plan",
                description: "Complete custom training, meal structure, and AI check-in feedback.",
                price: 99,
                durationDays: 30,
                isActive: true
            });
            packages.push(pkg);
        }

        // ── 3. Customers ──────────────────────────────────────────────────────
        console.log("Seeding 10 Customers...");
        const customerConfigs = [
            { fullName: "Marcus Chen", email: "client@pumpo.com", username: "marcus_chen", coachIndex: 0 },
            { fullName: "Sara Ghali", email: "client2@pumpo.com", username: "sara_ghali", coachIndex: 0 },
            { fullName: "John Doe", email: "client3@pumpo.com", username: "john_doe", coachIndex: 0 },
            { fullName: "Jane Smith", email: "client4@pumpo.com", username: "jane_smith", coachIndex: 1 },
            { fullName: "Michael Jordan", email: "client5@pumpo.com", username: "michael_jordan", coachIndex: 1 },
            { fullName: "Lebron James", email: "client6@pumpo.com", username: "lebron_james", coachIndex: 1 },
            { fullName: "Kobe Bryant", email: "client7@pumpo.com", username: "kobe_bryant", coachIndex: 2 },
            { fullName: "Lionel Messi", email: "client8@pumpo.com", username: "lionel_messi", coachIndex: 2 },
            { fullName: "Cristiano Ronaldo", email: "client9@pumpo.com", username: "cristiano_ronaldo", coachIndex: 2 },
            { fullName: "New Client", email: "newclient@pumpo.com", username: "new_client", coachIndex: -1 } // no coach / unsubscribed scenario
        ];

        const customers = [];
        for (const cfg of customerConfigs) {
            const custData = createUserFactory({
                fullName: cfg.fullName,
                email: cfg.email,
                username: cfg.username,
                role: "Customer"
            });
            const assignedCoachId = cfg.coachIndex !== -1 ? coaches[cfg.coachIndex]._id : null;

            const { user: customer } = await findOrCreate(custData, {
                fullName: custData.fullName,
                phoneNumber: custData.phoneNumber,
                coachId: assignedCoachId,
                age: 28 + getRandomNumber(0, 10),
                weight: 70 + getRandomNumber(0, 30),
                height: 165 + getRandomNumber(0, 25),
                gender: getRandomNumber(0, 1) === 0 ? "Male" : "Female",
                medicalConditions: "None",
                fitnessGoal: "Weight Loss",
                avatar: `https://i.pravatar.cc/150?u=${cfg.username}`
            });
            customers.push({ customer, coachIndex: cfg.coachIndex });
        }

        // ── 4. Subscriptions, Payments, Plans, Logs ────────────────────────────
        console.log("Seeding Scenario Relationships...");
        for (let idx = 0; idx < customers.length; idx++) {
            const { customer, coachIndex } = customers[idx];
            if (coachIndex === -1) {
                // Customer 10 has no coach and no subscription (New Client scenario)
                continue;
            }

            const coach = coaches[coachIndex];
            const packageDoc = packages[coachIndex];

            // Expired subscription scenario
            if (idx === 1 || idx === 4 || idx === 7) {
                console.log(`  Seeding expired subscription scenario for: ${customer.username}`);
                const expiredStart = new Date();
                expiredStart.setDate(expiredStart.getDate() - 40);
                const expiredEnd = new Date();
                expiredEnd.setDate(expiredEnd.getDate() - 10);

                const expSub = await Subscription.create({
                    customerId: customer._id,
                    coachId: coach._id,
                    packageId: packageDoc._id,
                    startDate: expiredStart,
                    endDate: expiredEnd,
                    status: "expired"
                });

                await Payment.create({
                    userId: customer._id,
                    coachId: coach._id,
                    amount: packageDoc.price,
                    status: "completed",
                    paymentMethod: "card",
                    subscriptionId: expSub._id,
                    transactionId: "ch_" + Math.random().toString(36).substr(2, 9)
                });

                await Profile.findOneAndUpdate(
                    { userId: customer._id },
                    { $set: { coachId: coach._id, subscriptionStatus: "inactive", subscriptionPlan: packageDoc.title } }
                );
            } else {
                // Active subscription scenario
                console.log(`  Seeding active subscription scenario for: ${customer.username}`);
                const activeStart = new Date();
                activeStart.setDate(activeStart.getDate() - 5);
                const activeEnd = new Date();
                activeEnd.setDate(activeEnd.getDate() + 25);

                const activeSub = await Subscription.create({
                    customerId: customer._id,
                    coachId: coach._id,
                    packageId: packageDoc._id,
                    startDate: activeStart,
                    endDate: activeEnd,
                    status: "active"
                });

                await Payment.create({
                    userId: customer._id,
                    coachId: coach._id,
                    amount: packageDoc.price,
                    status: "completed",
                    paymentMethod: "card",
                    subscriptionId: activeSub._id,
                    transactionId: "ch_" + Math.random().toString(36).substr(2, 9)
                });

                await Profile.findOneAndUpdate(
                    { userId: customer._id },
                    { $set: { coachId: coach._id, subscriptionStatus: "active", subscriptionPlan: packageDoc.title } }
                );
            }

            // Completed Plan scenario vs Active Plan scenario
            if (idx === 2 || idx === 5) {
                console.log(`  Seeding completed plan scenario for: ${customer.username}`);
                const wp = await WorkoutPlan.create({
                    ...createWorkoutPlanFactory(customer._id, coach._id),
                    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                    endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    status: "completed"
                });
                const np = await NutritionPlan.create({
                    ...createNutritionPlanFactory(customer._id, coach._id),
                    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                    endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    status: "completed"
                });
                await Plan.create({
                    ...createPlanFactory(customer._id, coach._id, wp._id, np._id),
                    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                    endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    status: "completed",
                    isActive: false
                });
            } else {
                console.log(`  Seeding active plan scenario for: ${customer.username}`);
                const wp = await WorkoutPlan.create(createWorkoutPlanFactory(customer._id, coach._id));
                const np = await NutritionPlan.create(createNutritionPlanFactory(customer._id, coach._id));
                const activePlan = await Plan.create(createPlanFactory(customer._id, coach._id, wp._id, np._id));

                // ── 5. Plan Adjustments (Pending, Approved, Rejected) ────────────────
                if (idx === 0) {
                    console.log(`  Seeding pending AI adjustment for: ${customer.username}`);
                    const photo = await ProgressPhoto.create(createProgressPhotoFactory(customer._id, coach._id));
                    const checkIn = await CheckIn.create(createCheckInFactory(customer._id, coach._id, photo._id));
                    const analysis = await AIAnalysis.create(createAIAnalysisFactory(checkIn._id, customer._id));
                    await PlanAdjustment.create({
                        userId: customer._id,
                        analysisId: analysis._id,
                        currentPlanId: activePlan._id,
                        planVersion: 1,
                        status: "pending",
                        summary: "Increase daily calorie target by 200 kcal to fuel hypertrophy demands.",
                        workoutChanges: [{ exercise: "Squats", changeType: "sets", currentValue: 3, suggestedValue: 4, reason: "Progressive overload" }],
                        nutritionChanges: [{ field: "targetCalories", currentValue: 2500, suggestedValue: 2700, reason: "Energy demand" }]
                    });
                } else if (idx === 3) {
                    console.log(`  Seeding approved adjustment for: ${customer.username}`);
                    const photo = await ProgressPhoto.create(createProgressPhotoFactory(customer._id, coach._id));
                    const checkIn = await CheckIn.create(createCheckInFactory(customer._id, coach._id, photo._id));
                    const analysis = await AIAnalysis.create(createAIAnalysisFactory(checkIn._id, customer._id));
                    await PlanAdjustment.create({
                        userId: customer._id,
                        analysisId: analysis._id,
                        currentPlanId: activePlan._id,
                        planVersion: 1,
                        status: "approved",
                        summary: "Adjust macros: boost protein intake.",
                        approvedBy: coach._id,
                        approvedAt: new Date(),
                        workoutChanges: [],
                        nutritionChanges: [{ field: "targetProtein", currentValue: 140, suggestedValue: 160, reason: "Muscle preservation" }]
                    });
                } else if (idx === 6) {
                    console.log(`  Seeding rejected adjustment for: ${customer.username}`);
                    const photo = await ProgressPhoto.create(createProgressPhotoFactory(customer._id, coach._id));
                    const checkIn = await CheckIn.create(createCheckInFactory(customer._id, coach._id, photo._id));
                    const analysis = await AIAnalysis.create(createAIAnalysisFactory(checkIn._id, customer._id));
                    await PlanAdjustment.create({
                        userId: customer._id,
                        analysisId: analysis._id,
                        currentPlanId: activePlan._id,
                        planVersion: 1,
                        status: "rejected",
                        summary: "Reduce training frequency.",
                        coachNotes: "Client can sustain current volume; no reduction needed.",
                        workoutChanges: [{ exercise: "Squats", changeType: "sets", currentValue: 4, suggestedValue: 3, reason: "Fatigue control" }],
                        nutritionChanges: []
                    });
                }
            }

            // Daily Logs (Workout & Nutrition)
            for (let d = 0; d < 7; d++) {
                const logDate = new Date();
                logDate.setDate(logDate.getDate() - d);
                await WorkoutLog.create(createWorkoutLogFactory(customer._id, coach._id, logDate));
                await NutritionLog.create(createNutritionLogFactory(customer._id, coach._id, logDate));
            }

            // Check-ins, AI analysis, adherence scores
            for (let w = 0; w < 4; w++) {
                const checkInDate = new Date();
                checkInDate.setDate(checkInDate.getDate() - w * 7);
                const photo = await ProgressPhoto.create(createProgressPhotoFactory(customer._id, coach._id, checkInDate));
                const checkIn = await CheckIn.create(createCheckInFactory(customer._id, coach._id, photo._id, checkInDate));
                await AIAnalysis.create(createAIAnalysisFactory(checkIn._id, customer._id));
                await AdherenceScore.create(createAdherenceScoreFactory(customer._id, coach._id, checkIn._id, checkInDate));
            }

            // Notifications
            await Notification.create(createNotificationFactory(coach._id, customer._id, null, "Coach"));
            await Notification.create(createNotificationFactory(customer._id, coach._id, null, "Customer"));
        }

        // ── 6. Community Posts & Comments ─────────────────────────────────────
        console.log("Seeding Community posts and comments...");
        const allUsers = [admin, ...coaches, ...customers.map(c => c.customer)];
        const posts = [];

        for (const user of allUsers) {
            const post = await Post.create(createPostFactory(user._id, []));
            posts.push(post);
        }

        for (const post of posts) {
            const otherUsers = allUsers.filter(u => u._id.toString() !== post.userId.toString());
            await Comment.create(createCommentFactory(post._id, otherUsers[0]._id));
            await Comment.create(createCommentFactory(post._id, otherUsers[1]._id));
        }

        // ── 7. Connections ────────────────────────────────────────────────────
        console.log("Seeding Connections...");
        for (let i = 0; i < coaches.length; i++) {
            for (let j = i + 1; j < coaches.length; j++) {
                await Connection.create(createConnectionFactory(coaches[i]._id, coaches[j]._id, "accepted"));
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

seed();
