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

const validate = (schema, source = "body") => (req, res, next) => {

    const payload =
        req[source] !== undefined && req[source] !== null && typeof req[source] === "object" && !Array.isArray(req[source])
            ? req[source]
            : {};

    const { error, value } = schema.validate(payload, validateOptions);
    if (error) {
        const message = error.details.map((detail) => detail.message).join(", ");
        throw new ApiError(400, message);
    }
    if (source === "query" || source === "params") {
        const target = req[source] || {};
        for (const key of Object.keys(target)) {
            delete target[key];
        }
        Object.assign(target, value);
    } else {
        req[source] = value;
    }
    next();
};

export { validate, schemas };
