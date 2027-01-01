import Joi from "joi";
import { EXERCISE_CATEGORIES, MUSCLE_GROUPS } from "../models/Exercise.model.js";
import { PAYMENT_METHODS } from "../models/Payment.model.js";
import { countDays, isDay } from "../utils/days.js";

const objectId = () => Joi.string().regex(/^[0-9a-fA-F]{24}$/);
const amount = () => Joi.number().min(0).allow(null);
const day = () => Joi.string().custom((value, helpers) => (isDay(value) ? value : helpers.error("any.invalid")))
    .messages({ "any.invalid": "{{#label}} must be a date such as 2027-01-31" });
const MAX_DAYS = 3 * 366;
/** Both days or none, in the right order, and at most three years */
const withDates = (fields) => Joi.object({ ...fields, from: day(), to: day() }).and("from", "to").custom((value, helpers) => {
    const days = value.from ? countDays(value.from, value.to) : 1;
    if (days < 1) return helpers.message("The start date must not be after the end date");
    if (days > MAX_DAYS) return helpers.message("Choose at most three years");
    return value;
});
const draftFields = {
    customerId: objectId().required(),
    title: Joi.string().trim().required().max(100),
    description: Joi.string().trim().max(2000).allow("").default("")
};
const exerciseFields = {
    name: Joi.string().trim().min(2).max(100),
    nameAr: Joi.string().trim().max(100).allow(""),
    muscleGroup: Joi.string().valid(...MUSCLE_GROUPS),
    category: Joi.string().valid(...EXERCISE_CATEGORIES),
    mediaUrl: Joi.string().trim().uri({ scheme: ["http", "https"] }).max(500).allow("") // shown to clients as a link
};

// Shared by create and update, so the two can never drift apart. Owner, coach and
// review status are missing on purpose: unknown fields are removed from the request.
const workoutLogFields = {
    date: Joi.date().iso(),
    exercises: Joi.array().max(100).items(Joi.object({
        exerciseId: objectId().allow(null),
        exerciseName: Joi.string().required(),
        sets: amount(),
        reps: amount(),
        weight: amount(),
        notes: Joi.string().allow("", null)
    })),
    overallNotes: Joi.string().allow("", null)
};
const nutritionLogFields = {
    date: Joi.date().iso(),
    meals: Joi.array().max(50).items(Joi.object({
        mealName: Joi.string().allow("", null),
        foods: Joi.array().items(Joi.string().allow("")),
        calories: amount(),
        protein: amount(),
        carbs: amount(),
        fat: amount()
    })),
    totalDailyCalories: amount(),
    water: amount(),
    metabolicStrategy: Joi.string().allow("", null),
    digestionNotes: Joi.string().allow("", null)
};

const schemas = {
    auth: {
        register: Joi.object({
            fullName: Joi.string().required().min(3).max(50),
            email: Joi.string().required().email(),
            username: Joi.string().required().min(3).max(30),
            password: Joi.string().required().min(8),
            phoneNumber: Joi.string().optional(),
            role: Joi.string().valid("Customer", "Coach", "Admin").optional()
        }),
        login: Joi.object({
            email: Joi.string().email().optional(),
            username: Joi.string().optional(),
            phoneNumber: Joi.string().optional(),
            password: Joi.string().required()
        }).or("email", "username", "phoneNumber"),
        verifyEmail: Joi.object({
            token: Joi.string().required()
        }),
        resendVerification: Joi.object({
            email: Joi.string().required().email()
        }),
        changePassword: Joi.object({
            currentPassword: Joi.string().required(),
            newPassword: Joi.string().required().min(8)
        }),
        forgotPassword: Joi.object({
            email: Joi.string().required().email()
        }),
        resetPassword: Joi.object({
            token: Joi.string().required(),
            password: Joi.string().required().min(8)
        })
    },
    user: {
        updateProfile: Joi.object({
            fullName:          Joi.string().optional().min(3).max(50),
            phoneNumber:       Joi.string().optional().allow(""),
            phone:             Joi.string().optional().allow(""),
            fitnessGoal:       Joi.string().optional().allow(""),
            age:               Joi.number().integer().min(0).max(120).optional().allow(null),
            weight:            Joi.number().min(0).max(500).optional().allow(null),
            height:            Joi.number().min(0).max(300).optional().allow(null),
            gender:            Joi.string().valid("Male", "Female").optional().allow(null, ""),
            medicalConditions: Joi.string().optional().allow(""),
            bio:               Joi.string().max(1000).optional().allow(""),
        }),
        address: Joi.object({
            addressLine1: Joi.string().required(),
            addressLine2: Joi.string().optional().allow(""),
            city: Joi.string().required(),
            state: Joi.string().required(),
            postalCode: Joi.string().required(),
            country: Joi.string().required(),
            isDefault: Joi.boolean().optional(),
            _id: Joi.string().optional() // for updates
        })
    },
    fitness: {
        knowledge: Joi.object({
            title: Joi.string().required().min(5).max(100),
            category: Joi.string().required().valid("Nutrition", "Training", "General")
        }),
        // A draft is always sent whole: what is missing becomes empty
        workoutDraft: Joi.object({
            ...draftFields,
            exercises: Joi.array().max(200).default([]).items(Joi.object({
                exerciseId: objectId().allow(null),
                exerciseName: Joi.string().trim().required().max(100),
                day: Joi.string().valid("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"),
                sets: amount().max(100),
                reps: Joi.string().trim().max(20).allow("", null),
                targetWeight: amount().max(1000),
                rpe: amount().max(10),
                notes: Joi.string().trim().max(500).allow("", null)
            }))
        }),
        nutritionDraft: Joi.object({
            ...draftFields,
            meals: Joi.array().max(20).default([]).items(Joi.object({
                mealName: Joi.string().trim().required().max(100),
                time: Joi.string().trim().max(30).allow("", null),
                foods: Joi.array().max(50).items(Joi.string().trim().max(200)).default([]),
                calories: amount(),
                protein: amount(),
                carbs: amount(),
                fat: amount()
            })),
            targetCalories: amount().default(null),
            targetProtein: amount().default(null),
            targetCarbs: amount().default(null),
            targetFats: amount().default(null),
            targetWater: amount().default(null)
        }),
        publishPlan: Joi.object({
            weeks: Joi.number().integer().min(1).max(52).default(4)
        }),
        createWorkoutLog: Joi.object({ ...workoutLogFields, userId: objectId(), planId: objectId() }),
        updateWorkoutLog: Joi.object(workoutLogFields),
        createNutritionLog: Joi.object({ ...nutritionLogFields, userId: objectId() }),
        updateNutritionLog: Joi.object(nutritionLogFields),
        updateCheckIn: Joi.object({
            weight: Joi.number().min(0),
            energyLevel: Joi.number().min(1).max(10),
            mood: Joi.string().allow(""),
            notes: Joi.string().allow(""),
            progressPhotoId: objectId()
        }),
        createScore: Joi.object({
            userId: objectId().required(),
            checkInId: objectId(),
            weekStartDate: Joi.date().iso().required(),
            workoutAdherence: Joi.number().min(0).max(100).default(0),
            nutritionAdherence: Joi.number().min(0).max(100).default(0),
            feedback: Joi.string().allow("")
        }),
        updateScore: Joi.object({
            workoutAdherence: Joi.number().min(0).max(100),
            nutritionAdherence: Joi.number().min(0).max(100),
            feedback: Joi.string().allow("")
        }),
        generateFeedback: Joi.object({
            userId: objectId().required(),
            weekStartDate: Joi.date().iso().required()
        }),
        checkIn: Joi.object({
            weight: Joi.number().required().min(0),
            energyLevel: Joi.number().required().min(1).max(10),
            mood: Joi.string().optional().allow(""),
            notes: Joi.string().optional().allow(""),
            progressPhotoId: Joi.string().optional().regex(/^[0-9a-fA-F]{24}$/)
        })
    },
    admin: {
        updateStatus: Joi.object({
            isDeleted: Joi.boolean().optional(),
            isRestricted: Joi.boolean().optional(),
            restrictionReason: Joi.string().optional().allow("").max(300)
        }).or("isDeleted", "isRestricted", "restrictionReason"),
        hardDelete: Joi.object({
            confirm: Joi.string().required()
        }),
    },
    coach: {
        updateCustomerProfile: Joi.object({
            age: Joi.number().min(0).max(120).optional(),
            weight: Joi.number().min(0).max(500).optional(),
            height: Joi.number().min(0).max(300).optional(),
            gender: Joi.string().valid("Male", "Female", "Other").optional(),
            medicalConditions: Joi.string().optional().allow(""),
            fitnessGoal: Joi.string().optional().allow("")
        }),
        blockClient: Joi.object({
            blocked: Joi.boolean().required(),
            reason: Joi.string().trim().max(300).allow("")
        }),
        // A price of 0 is a free period and needs no method
        activateSubscription: Joi.object({
            packageId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Package ID format"),
            durationDays: Joi.number().integer().min(1).max(1095),
            amount: Joi.number().required().min(0).max(1000000).precision(2),
            paymentMethod: Joi.string().valid(...PAYMENT_METHODS)
                .when("amount", { is: Joi.number().greater(0).required(), then: Joi.required() }),
            reference: Joi.string().trim().max(100).allow(""),
            note: Joi.string().trim().max(500).allow(""),
            requestId: Joi.string().required().min(16).max(64)
        }),
        voidPayment: Joi.object({
            reason: Joi.string().trim().required().min(3).max(300)
        }),
        // The scores are calculated, never sent
        submitAdherenceScore: Joi.object({
            userId: objectId().required(),
            checkInId: objectId(),
            feedback: Joi.string().trim().required().max(2000)
        }),
        createExercise: Joi.object(exerciseFields).fork(["name", "muscleGroup", "category"], (field) => field.required()),
        updateExercise: Joi.object({ ...exerciseFields, isArchived: Joi.boolean() }).min(1),
        createPackage: Joi.object({
            title: Joi.string().required().min(3).max(100),
            description: Joi.string().optional().allow(""),
            price: Joi.number().required().min(0),
            durationDays: Joi.number().required().integer().min(1)
        }),
        updatePackage: Joi.object({
            title: Joi.string().optional().min(3).max(100),
            description: Joi.string().optional().allow(""),
            price: Joi.number().optional().min(0),
            durationDays: Joi.number().optional().integer().min(1),
            isActive: Joi.boolean().optional()
        })
    },
    query: {
        dateRange: withDates({}),
        records: withDates({
            page: Joi.number().integer().min(1),
            limit: Joi.number().integer().min(1).max(100),
            userId: objectId().allow("")
        }),
        pagination: Joi.object({
            page: Joi.number().integer().min(1).optional(),
            limit: Joi.number().integer().min(1).max(100).optional(),
            search: Joi.string().optional().allow(""),
            status: Joi.string().valid("active", "restricted").optional().allow("")
        }),
        clients: Joi.object({
            page: Joi.number().integer().min(1).optional(),
            limit: Joi.number().integer().min(1).max(100).optional(),
            search: Joi.string().trim().max(100).optional().allow(""),
            status: Joi.string().valid("waiting", "active", "expired", "blocked").optional().allow("")
        }),
        plans: Joi.object({
            page: Joi.number().integer().min(1).optional(),
            limit: Joi.number().integer().min(1).max(100).optional(),
            userId: objectId().allow(""),
            status: Joi.string().valid("draft", "active", "archived")
        }),
        payments: Joi.object({
            page: Joi.number().integer().min(1).optional(),
            limit: Joi.number().integer().min(1).max(100).optional(),
            clientId: Joi.string().regex(/^[0-9a-fA-F]{24}$/).message("Invalid client ID format"),
            status: Joi.string().valid("all", "completed", "voided").allow("")
        })
    },
    params: {
        objectId: Joi.object({
            id: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid ID format")
        }),
        customerId: Joi.object({
            customerId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Customer ID format")
        }),
        userId: Joi.object({
            userId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid User ID format")
        }),
        adjustmentId: Joi.object({
            adjustmentId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Adjustment ID format")
        })
    }
};

export { schemas };
