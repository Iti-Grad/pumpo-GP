import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import jwt from "jsonwebtoken";
import { User } from "../models/User.model.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        // Prefer the Authorization header — it's what the client explicitly sends for the
        // active session. The accessToken cookie is shared per-browser/domain across every
        // tab, so trusting it first lets a login in one tab silently override the identity
        // resolved for requests from a different tab/account (see: navbar showing another
        // user's data after switching accounts in the same browser).
        const token = req.header("Authorization")?.replace("Bearer ", "") || req.cookies?.accessToken;

        if (!token) {
            throw new ApiError(401, "Unauthorized request");
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken +isDeleted").populate("profile");

        if (!user || user.isTokenRevoked(decodedToken)) {
            throw new ApiError(401, "Invalid Access Token");
        }

        if (user.isDeleted) {
            throw new ApiError(403, "This account is no longer active");
        }

        if (user.isRestricted) {
            throw new ApiError(403, `Your account is restricted. Reason: ${user.restrictionReason || "Violation of Terms"}`);
        }

        req.user = user;
        next();
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token");
    }
});

/**
 * Optional Authentication Middleware
 * Does not throw error if token is missing/invalid, just sets req.user to null
 */
export const optionalAuth = asyncHandler(async (req, res, next) => {
    try {
        // Same header-first precedence as verifyJWT — see comment there.
        const token = req.header("Authorization")?.replace("Bearer ", "") || req.cookies?.accessToken;

        if (!token) {
            req.user = null;
            return next();
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken +isDeleted").populate("profile");

        if (user && (user.isDeleted || user.isRestricted || user.isTokenRevoked(decodedToken))) {
            req.user = null;
        } else {
            req.user = user || null;
        }
        next();
    } catch (error) {
        req.user = null;
        next();
    }
});

