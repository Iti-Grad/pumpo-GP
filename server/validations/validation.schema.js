import Joi from "joi";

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
        refreshToken: Joi.object({
            refreshToken: Joi.string().required()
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
            fullName: Joi.string().optional().min(3).max(50),
            phoneNumber: Joi.string().optional(),
            fitnessGoal: Joi.string().optional().allow("")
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
        workoutLog: Joi.object({
            date: Joi.date().iso().optional(),
            exercises: Joi.array().items(Joi.object({
                exerciseName: Joi.string().required(),
                sets: Joi.number().integer().optional().min(1),
                reps: Joi.alternatives().try(Joi.string(), Joi.number()).optional(),
                weight: Joi.number().optional().min(0),
                notes: Joi.string().optional().allow("")
            })).min(1).required().messages({
                "array.min": "At least one exercise is required",
                "any.required": "exercises is required"
            }),
            overallNotes: Joi.string().optional().allow(""),
            userId: Joi.string().optional().regex(/^[0-9a-fA-F]{24}$/).message("Invalid userId format")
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
        nutritionLog: Joi.object({
            mealName: Joi.string().required(),
            totalCalories: Joi.number().optional().min(0),
            protein: Joi.number().optional().min(0),
            carbs: Joi.number().optional().min(0),
            fats: Joi.number().optional().min(0),
            userId: Joi.string().optional().regex(/^[0-9a-fA-F]{24}$/).message("Invalid userId format")
        }),
        updateNutritionPlan: Joi.object({
            title: Joi.string().optional().min(3).max(100),
            description: Joi.string().optional().allow(""),
            targetCalories: Joi.number().optional().min(0),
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
            })).optional(),
            startDate: Joi.date().iso().optional(),
            endDate: Joi.date().iso().optional(),
            status: Joi.string().valid("active", "completed", "cancelled").optional()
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
        }).or("isDeleted", "isRestricted", "restrictionReason")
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
        }),
        approveRejectAdjustment: Joi.object({
            coachNotes: Joi.string().optional().allow("").max(500)
        })
    },
    payments: {
        createCheckoutSession: Joi.object({
            packageId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).message("Invalid Package ID format")
        })
    },
    query: {
        pagination: Joi.object({
            page: Joi.number().integer().min(1).optional(),
            limit: Joi.number().integer().min(1).max(100).optional(),
            search: Joi.string().optional().allow(""),
            status: Joi.string().valid("active", "restricted").optional()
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
