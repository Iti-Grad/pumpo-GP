import Joi from "joi";
import { ApiError } from "../utils/ApiError.js";

/**
 * Validation schemas and middleware
 */
const validateOptions = {
    // stop validation on first error
    abortEarly: false,
    // strip unknown fields
    stripUnknown: true
};

const validate = (schema) => (req, res, next) => {

    const payload =
        req.body !== undefined && req.body !== null && typeof req.body === "object" && !Array.isArray(req.body)
            ? req.body
            : {};

    const { error, value } = schema.validate(payload, validateOptions);
    if (error) {
        const message = error.details.map((detail) => detail.message).join(", ");
        throw new ApiError(400, message);
    }
    req.body = value;
    next();
};

const schemas = {
    auth: {
        register: Joi.object({

            fullName: Joi.string().required().min(3).max(50),
            email: Joi.string().required().email(),
            username: Joi.string().required().alphanum().min(3).max(30),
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

};

export { validate, schemas };