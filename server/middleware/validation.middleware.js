import { ApiError } from "../utils/ApiError.js";
import { schemas } from "../validations/validation.schema.js";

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

export { validate, schemas };