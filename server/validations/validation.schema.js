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
            fullName: Joi.string().optional().min(3).max(50),
            phoneNumber: Joi.string().optional()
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
            goals: Joi.string().optional().allow("")
        }),
        submitAdherenceScore: Joi.object({
            userId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/),
            weekStartDate: Joi.date().iso().required(),
            workoutAdherence: Joi.number().min(0).max(100).optional().default(0),
            nutritionAdherence: Joi.number().min(0).max(100).optional().default(0),
            aiFeedback: Joi.string().optional().allow("")
        })
    }
};

export { schemas };
