import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { AuthService } from "../services/auth.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const getCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const serverUrl = process.env.APP_URL || "http://localhost:8000";

    let sameSite = "lax";
    let secure = isProduction;

    if (isProduction) {
        const getRegistrableDomain = (urlStr) => {
            try {
                const url = new URL(urlStr);
                const parts = url.hostname.split('.');
                if (parts.length >= 2) {
                    return parts.slice(-2).join('.');
                }
                return url.hostname;
            } catch (e) {
                return null;
            }
        };

        const clientDomain = getRegistrableDomain(clientUrl);
        const serverDomain = getRegistrableDomain(serverUrl);

        if (clientDomain && serverDomain && clientDomain !== serverDomain) {
            sameSite = "none";
            secure = true;
        }
    }

    return {
        httpOnly: true,
        secure,
        sameSite
    };
};

const registerUser = asyncHandler(async (req, res) => {
    const user = await AuthService.registerUser(req.body);
    return res.status(201).json(
        new ApiResponse(201, user, "User registered successfully. Please verify your email.")
    );
});

const verifyEmail = asyncHandler(async (req, res) => {
    const { token } = req.body;
    await AuthService.verifyEmail(token);
    return res.status(200).json(
        new ApiResponse(200, {}, "Email verified successfully")
    );
});

const loginUser = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await AuthService.loginUser(req.body);

    const options = getCookieOptions();

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, { user, accessToken, refreshToken }, "User logged in successfully")
        );
});

const logoutUser = asyncHandler(async (req, res) => {
    await AuthService.logoutUser(req.user._id);

    const options = getCookieOptions();

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "User logged out"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request");
    }

    const { accessToken, refreshToken } = await AuthService.refreshAccessToken(incomingRefreshToken);

    const options = getCookieOptions();

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, { accessToken, refreshToken }, "Access token refreshed")
        );
});

const googleAuthSuccess = asyncHandler(async (req, res) => {
    const { accessToken, refreshToken } = await AuthService.generateAccessAndRefreshTokens(req.user._id);

    const options = getCookieOptions();

    return res
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/auth-success?token=${accessToken}`);
});

const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    await AuthService.forgotPassword(email);
    return res.status(200).json(
        new ApiResponse(200, {}, "Password reset link sent to email")
    );
});

const resetPassword = asyncHandler(async (req, res) => {
    const { token, password } = req.body;
    await AuthService.resetPassword(token, password);
    return res.status(200).json(
        new ApiResponse(200, {}, "Password has been reset successfully")
    );
});

const getCurrentUser = asyncHandler(async (req, res) => {
    const accessToken = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    return res.status(200).json(
        new ApiResponse(200, { user: req.user, accessToken }, "Session retrieved successfully")
    );
});

export {
    registerUser,
    verifyEmail,
    loginUser,
    logoutUser,
    refreshAccessToken,
    googleAuthSuccess,
    forgotPassword,
    resetPassword,
    getCurrentUser
};
