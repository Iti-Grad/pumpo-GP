import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";

// Fix for DNS resolution issues in certain regions (e.g., Egypt)
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { KnowledgeBase } from "../models/RAG.model.js";
import Payment from "../models/Payment.model.js";

import { createUserFactory } from "./factories/user.factory.js";
import { createWorkoutLogFactory, createNutritionLogFactory, createAdherenceScoreFactory } from "./factories/fitness.factory.js";
import { createPaymentFactory } from "./factories/payment.factory.js";
import { createKnowledgeFactory } from "./factories/knowledge.factory.js";
import { createNotificationFactory } from "./factories/notification.factory.js";
import { Notification } from "../models/Notification.model.js";

dotenv.config();

const SEED_CONFIG = {
    ADMINS: 1,
    COACHES: 5,
    CUSTOMERS_PER_COACH: 4,
    LOGS_PER_CUSTOMER: 5,
    PAYMENTS_PER_CUSTOMER: 2,
    KNOWLEDGE_PER_COACH: 3
};

const clearDatabase = async () => {
    console.log("🧹 Clearing existing data...");
    await User.deleteMany({});
    await Profile.deleteMany({});
    await WorkoutLog.deleteMany({});
    await NutritionLog.deleteMany({});
    await AdherenceScore.deleteMany({});
    await KnowledgeBase.deleteMany({});
    await Payment.deleteMany({});
    await Notification.deleteMany({});
    console.log("✅ Database cleared.");
};

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("🚀 Connected to MongoDB for seeding...");

        await clearDatabase();

        // 1. Seed Admin
        console.log("👤 Seeding Admin...");
        const adminData = createUserFactory({ 
            fullName: "System Admin", 
            email: "admin@pumpo.com", 
            username: "admin", 
            role: "Admin" 
        });
        const admin = await User.create(adminData);
        await Profile.create({
            userId: admin._id,
            fullName: adminData.fullName,
            phoneNumber: adminData.phoneNumber
        });

        // 2. Seed Coaches
        console.log(`👨‍🏫 Seeding ${SEED_CONFIG.COACHES} Coaches...`);
        const coaches = [];
        for (let i = 0; i < SEED_CONFIG.COACHES; i++) {
            const coachData = createUserFactory({ role: "Coach" });
            const coach = await User.create(coachData);
            coaches.push(coach);

            await Profile.create({
                userId: coach._id,
                fullName: coachData.fullName,
                phoneNumber: coachData.phoneNumber
            });
            
            // Seed KnowledgeBase for each coach
            for (let j = 0; j < SEED_CONFIG.KNOWLEDGE_PER_COACH; j++) {
                await KnowledgeBase.create(createKnowledgeFactory(coach._id));
            }
        }

        // 3. Seed Customers linked to Coaches
        console.log(`👥 Seeding Customers...`);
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
                    goals: customerData.goals
                });

                // Seed Logs for each customer
                for (let j = 0; j < SEED_CONFIG.LOGS_PER_CUSTOMER; j++) {
                    const date = new Date();
                    date.setDate(date.getDate() - j);
                    
                    await WorkoutLog.create(createWorkoutLogFactory(customer._id, coach._id, date));
                    await NutritionLog.create(createNutritionLogFactory(customer._id, coach._id, date));
                }

                // Seed Adherence Scores
                await AdherenceScore.create(createAdherenceScoreFactory(customer._id, coach._id));

                // Seed Payments
                for (let k = 0; k < SEED_CONFIG.PAYMENTS_PER_CUSTOMER; k++) {
                    await Payment.create(createPaymentFactory(customer._id, coach._id));
                }

                // Seed Notifications — coach receives log/payment alerts, customer receives plan/score alerts
                for (let n = 0; n < 2; n++) {
                    await Notification.create(createNotificationFactory(coach._id, customer._id, null, 'Coach'));
                }
                for (let n = 0; n < 2; n++) {
                    await Notification.create(createNotificationFactory(customer._id, coach._id, null, 'Customer'));
                }
            }
        }

        console.log("✨ Seeding completed successfully!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
};

seed();
