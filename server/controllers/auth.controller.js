import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { AuthService } from "../services/auth.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ClientService } from "../services/client.service.js";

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

/** Stores the login in cookies. The refresh cookie lasts as long as its token, even after the browser closes. */
const setLoginCookies = (res, { accessToken, refreshToken, refreshExpiresAt }) => {
    const options = getCookieOptions();
    res.cookie("accessToken", accessToken, options);
    if (refreshToken) res.cookie("refreshToken", refreshToken, { ...options, expires: refreshExpiresAt });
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

const resendVerification = asyncHandler(async (req, res) => {
    await AuthService.resendVerification(req.body.email);
    return res.status(200).json(
        new ApiResponse(200, {}, "If this account still needs verification, a new link has been sent")
    );
});

const loginUser = asyncHandler(async (req, res) => {
    const { user, ...session } = await AuthService.loginUser(req.body);
    setLoginCookies(res, session);
    const { accessToken, refreshToken } = session;
    return res.status(200).json(
        new ApiResponse(200, { user: await ClientService.describeAccount(user), accessToken, refreshToken }, "User logged in successfully")
    );
});

// No access token needed: signing out must work even after it has expired
const logoutUser = asyncHandler(async (req, res) => {
    await AuthService.logout(req.cookies?.refreshToken || req.body?.refreshToken);

    const options = getCookieOptions();

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "User logged out"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request");
    }

    const session = await AuthService.refreshAccessToken(incomingRefreshToken);
    setLoginCookies(res, session);
    const { accessToken, refreshToken } = session;
    return res.status(200).json(
        new ApiResponse(200, { accessToken, refreshToken }, "Access token refreshed")
    );
});

const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const session = await AuthService.changePassword(req.user._id, currentPassword, newPassword);
    setLoginCookies(res, session);
    return res.status(200).json(
        new ApiResponse(200, { accessToken: session.accessToken }, "Password changed. Other devices have been signed out.")
    );
});

const googleAuthSuccess = asyncHandler(async (req, res) => {
    const session = await AuthService.startSession(req.user);
    setLoginCookies(res, session);
    return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/auth-success?token=${session.accessToken}`);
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
    // Same order as verifyJWT, so the token always belongs to the returned user
    const accessToken = req.header("Authorization")?.replace("Bearer ", "") || req.cookies?.accessToken;
    return res.status(200).json(
        new ApiResponse(200, { user: await ClientService.describeAccount(req.user), accessToken }, "Session retrieved successfully")
    );
});

export {
    registerUser,
    verifyEmail,
    resendVerification,
    changePassword,
    loginUser,
    logoutUser,
    refreshAccessToken,
    googleAuthSuccess,
    forgotPassword,
    resetPassword,
    getCurrentUser
};
