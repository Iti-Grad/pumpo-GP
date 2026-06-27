import { Router } from "express";
import {
    registerUser,
    verifyEmail,
    loginUser,
    logoutUser,
    refreshAccessToken,
    googleAuthSuccess,
    getCurrentUser
} from "../../controllers/auth.controller.js";
import passport from "passport";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";
import { authRateLimiter } from "../../middleware/security.middleware.js";

const router = Router();

router.route("/register").post(validate(schemas.auth.register), registerUser);
router.route("/verify-email/:token").get(verifyEmail);
router.route("/login").post(validate(schemas.auth.login), loginUser);

// Secured routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/current-user").get(verifyJWT, getCurrentUser);

// Google OAuth routes
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/login" }),
    googleAuthSuccess
);

export default router;
