import rateLimit from "express-rate-limit";

// Rate limiting for auth routes
const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // Limit each IP to 20 requests per windowMs
    message: "Too many requests from this IP, please try again after 15 minutes",
    standardHeaders: true,
    legacyHeaders: false,
});

// Requests that send an email: keeps strangers from filling someone's inbox
// or using up the daily email allowance
const emailRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: "Too many requests from this IP, please try again after 15 minutes",
    standardHeaders: true,
    legacyHeaders: false,
});

// General API rate limiter
const apiRateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    message: "Rate limit exceeded, please wait a minute",
    standardHeaders: true,
    legacyHeaders: false,
});

// Recursively remove any keys starting with '$' to prevent NoSQL injection attacks
const sanitizeObject = (obj) => {
    if (obj && typeof obj === "object") {
        for (const key in obj) {
            if (key.startsWith("$")) {
                delete obj[key];
            } else {
                sanitizeObject(obj[key]);
            }
        }
    }
};

// Sanitize MongoDB queries middleware
const sanitizeMiddleware = (req, res, next) => {
    if (req.body) sanitizeObject(req.body);
    if (req.query) sanitizeObject(req.query);
    if (req.params) sanitizeObject(req.params);
    next();
};

export {
    authRateLimiter,
    emailRateLimiter,
    apiRateLimiter,
    sanitizeMiddleware
};
