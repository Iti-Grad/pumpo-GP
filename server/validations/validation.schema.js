import Joi from "joi";

const objectId = () => Joi.string().regex(/^[0-9a-fA-F]{24}$/);
const amount = () => Joi.number().min(0).allow(null);
const planStatus = () => Joi.string().valid("active", "completed", "cancelled");

// Shared by create and update, so the two can never drift apart. Owner, coach and
// review status are missing on purpose: unknown fields are removed from the request.
const workoutLogFields = {
    date: Joi.date().iso(),
    exercises: Joi.array().max(100).items(Joi.object({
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
        plan: Joi.object({
            customerId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/),
            workoutPlanId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/),
            nutritionPlanId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/),
            title: Joi.string().required().min(3).max(100),
            goal: Joi.string().required().min(3).max(200),
            plannedSessions: Joi.number().required().min(1),
            startDate: Joi.date().iso().required(),
            endDate: Joi.date().iso().required(),
            status: Joi.string().valid("active", "completed", "cancelled").optional().default("active"),
            isActive: Joi.boolean().optional().default(true)
        }),
        workoutPlan: Joi.object({
            customerId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/),
            title: Joi.string().required().min(3).max(100),
            description: Joi.string().optional().allow(""),
            exercises: Joi.array().items(Joi.object({
                exerciseName: Joi.string().required(),
                day: Joi.string().optional().allow(""),
                sets: Joi.number().optional().min(1),
                reps: Joi.alternatives().try(Joi.string(), Joi.number()).optional(),
                targetWeight: Joi.number().optional().min(0),
                notes: Joi.string().optional().allow("")
            })).required(),
            startDate: Joi.date().iso().required(),
            endDate: Joi.date().iso().required(),
            status: Joi.string().valid("active", "completed", "cancelled").optional().default("active")
        }),
        nutritionPlan: Joi.object({
            customerId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/),
            title: Joi.string().required().min(3).max(100),
            description: Joi.string().optional().allow(""),
            targetCalories: Joi.number().required().min(0),
            targetProtein: Joi.number().optional().min(0),
            targetCarbs: Joi.number().optional().min(0),
            targetFats: Joi.number().optional().min(0),
            targetWater: Joi.number().optional().min(0),
            meals: Joi.array().items(Joi.object({
                mealName: Joi.string().required(),
                time: Joi.string().optional().allow(""),
                foods: Joi.array().items(Joi.string()).required(),
                calories: Joi.number().optional().min(0),
                protein: Joi.number().optional().min(0),
                carbs: Joi.number().optional().min(0),
                fat: Joi.number().optional().min(0)
            })).required(),
            startDate: Joi.date().iso().required(),
            endDate: Joi.date().iso().required(),
            status: Joi.string().valid("active", "completed", "cancelled").optional().default("active")
        }),
        // Updates have no defaults and no customerId: fields that are not sent stay
        // the same, and a plan can never move to another client.
        updateWorkoutPlan: Joi.object({
            title: Joi.string().min(3).max(100),
            description: Joi.string().allow(""),
            exercises: Joi.array().items(Joi.object({
                exerciseName: Joi.string().required(),
                day: Joi.string().allow(""),
                sets: Joi.number().min(1),
                reps: Joi.alternatives().try(Joi.string(), Joi.number()),
                targetWeight: Joi.number().min(0),
                notes: Joi.string().allow("")
            })),
            startDate: Joi.date().iso(),
            endDate: Joi.date().iso(),
            status: planStatus()
        }),
        updateNutritionPlan: Joi.object({
            title: Joi.string().min(3).max(100),
            description: Joi.string().allow(""),
            targetCalories: Joi.number().min(0),
            targetProtein: Joi.number().min(0),
            targetCarbs: Joi.number().min(0),
            targetFats: Joi.number().min(0),
            targetWater: Joi.number().min(0),
            meals: Joi.array().items(Joi.object({
                mealName: Joi.string().required(),
                time: Joi.string().allow(""),
                foods: Joi.array().items(Joi.string()).required(),
                calories: Joi.number().min(0),
                protein: Joi.number().min(0),
                carbs: Joi.number().min(0),
                fat: Joi.number().min(0)
            })),
            startDate: Joi.date().iso(),
            endDate: Joi.date().iso(),
            status: planStatus()
        }),
        createWorkoutLog: Joi.object({ ...workoutLogFields, userId: objectId() }),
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
        progressPhoto: Joi.object({
            frontImage: Joi.string().required().uri(),
            sideImage: Joi.string().required().uri(),
            backImage: Joi.string().required().uri()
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
        assignSubscription: Joi.object({
            customerId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Customer ID format"),
            coachId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Coach ID format"),
            packageId: Joi.string().optional().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Package ID format"),
            durationDays: Joi.number().integer().min(1).optional()
        }),
        transferSubscription: Joi.object({
            customerId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Customer ID format"),
            newCoachId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Coach ID format")
        }),
        cancelSubscription: Joi.object({
            customerId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Customer ID format")
        })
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
        submitAdherenceScore: Joi.object({
            userId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/),
            checkInId: Joi.string().optional().regex(/^[0-9a-fA-F]{24}$/),
            weekStartDate: Joi.date().iso().required(),
            workoutAdherence: Joi.number().min(0).max(100).optional().default(0),
            nutritionAdherence: Joi.number().min(0).max(100).optional().default(0),
            aiFeedback: Joi.string().optional().allow("")
        }),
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
        payments: Joi.object({
            page: Joi.number().integer().min(1).optional(),
            limit: Joi.number().integer().min(1).max(100).optional(),
            status: Joi.string().optional().allow("")
        })
    },
    params: {
        objectId: Joi.object({
            id: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid ID format")
        }),
        coachObjectId: Joi.object({
            coachId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Coach ID format")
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
