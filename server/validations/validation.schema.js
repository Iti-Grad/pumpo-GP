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
        }).or("email", "username", "phoneNumber")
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
        linkCustomer: Joi.object({
            email: Joi.string().required().email()
        }),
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
            feedback: Joi.string().optional().allow("")
        })
    }
};

export { schemas };
