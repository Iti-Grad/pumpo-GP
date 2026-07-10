import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/auth.service.js", () => ({
    AuthService: {
        registerUser: vi.fn(),
        verifyEmail: vi.fn(),
        loginUser: vi.fn(),
        logoutUser: vi.fn(),
        refreshAccessToken: vi.fn(),
        generateAccessAndRefreshTokens: vi.fn(),
        forgotPassword: vi.fn(),
        resetPassword: vi.fn(),
    },
}));

const { AuthService } = await import("../../../services/auth.service.js");
const controller = await import("../../../controllers/auth.controller.js");

describe("auth.controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        delete process.env.NODE_ENV;
    });

    afterEach(() => {
        delete process.env.NODE_ENV;
        delete process.env.CLIENT_URL;
        delete process.env.APP_URL;
    });

    it("registerUser returns 201 with the created user", async () => {
        AuthService.registerUser.mockResolvedValue({ _id: "u1" });
        const req = mockRequest({ body: { email: "j@t.dev", username: "jane", password: "pw" } });
        const res = mockResponse();
        await runController(controller.registerUser, req, res);

        expect(AuthService.registerUser).toHaveBeenCalledWith(req.body);
        expect(res.status).toHaveBeenCalledWith(201);
    });

    it("verifyEmail verifies the body token", async () => {
        AuthService.verifyEmail.mockResolvedValue(true);
        const req = mockRequest({ body: { token: "raw" } });
        const res = mockResponse();
        await runController(controller.verifyEmail, req, res);
        expect(AuthService.verifyEmail).toHaveBeenCalledWith("raw");
    });

    describe("loginUser", () => {
        it("sets httpOnly auth cookies and returns tokens", async () => {
            AuthService.loginUser.mockResolvedValue({
                user: { _id: "u1" }, accessToken: "at", refreshToken: "rt",
            });
            const req = mockRequest({ body: { email: "j@t.dev", password: "pw" } });
            const res = mockResponse();
            await runController(controller.loginUser, req, res);

            expect(res.cookie).toHaveBeenCalledWith("accessToken", "at", expect.objectContaining({ httpOnly: true, sameSite: "lax" }));
            expect(res.cookie).toHaveBeenCalledWith("refreshToken", "rt", expect.any(Object));
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ accessToken: "at" }) })
            );
        });

        it("uses sameSite=none + secure for cross-domain production setups", async () => {
            process.env.NODE_ENV = "production";
            process.env.CLIENT_URL = "https://app.pumpo.com";
            process.env.APP_URL = "https://api.other-host.io";
            AuthService.loginUser.mockResolvedValue({ user: {}, accessToken: "at", refreshToken: "rt" });
            const req = mockRequest({ body: {} });
            const res = mockResponse();
            await runController(controller.loginUser, req, res);

            expect(res.cookie).toHaveBeenCalledWith(
                "accessToken", "at",
                expect.objectContaining({ sameSite: "none", secure: true })
            );
        });

        it("forwards 401s for bad credentials", async () => {
            const { ApiError } = await import("../../../utils/ApiError.js");
            AuthService.loginUser.mockRejectedValue(new ApiError(401, "Invalid user credentials"));
            const req = mockRequest({ body: {} });
            const res = mockResponse();
            const next = await runController(controller.loginUser, req, res);
            expectApiError(next, 401);
            expect(res.cookie).not.toHaveBeenCalled();
        });
    });

    it("logoutUser clears both cookies", async () => {
        AuthService.logoutUser.mockResolvedValue();
        const req = mockRequest({ user: { _id: "u1" } });
        const res = mockResponse();
        await runController(controller.logoutUser, req, res);

        expect(AuthService.logoutUser).toHaveBeenCalledWith("u1");
        expect(res.clearCookie).toHaveBeenCalledWith("accessToken", expect.any(Object));
        expect(res.clearCookie).toHaveBeenCalledWith("refreshToken", expect.any(Object));
    });

    describe("refreshAccessToken", () => {
        it("rejects with 401 when no refresh token is supplied", async () => {
            const req = mockRequest({ cookies: {}, body: {} });
            const res = mockResponse();
            const next = await runController(controller.refreshAccessToken, req, res);
            expectApiError(next, 401);
        });

        it("prefers the cookie token and re-issues cookies", async () => {
            AuthService.refreshAccessToken.mockResolvedValue({ accessToken: "new-at", refreshToken: "new-rt" });
            const req = mockRequest({ cookies: { refreshToken: "cookie-rt" }, body: { refreshToken: "body-rt" } });
            const res = mockResponse();
            await runController(controller.refreshAccessToken, req, res);

            expect(AuthService.refreshAccessToken).toHaveBeenCalledWith("cookie-rt");
            expect(res.cookie).toHaveBeenCalledWith("accessToken", "new-at", expect.any(Object));
        });

        it("falls back to the body token", async () => {
            AuthService.refreshAccessToken.mockResolvedValue({ accessToken: "a", refreshToken: "r" });
            const req = mockRequest({ cookies: {}, body: { refreshToken: "body-rt" } });
            const res = mockResponse();
            await runController(controller.refreshAccessToken, req, res);
            expect(AuthService.refreshAccessToken).toHaveBeenCalledWith("body-rt");
        });
    });

    it("googleAuthSuccess sets cookies and redirects to the client", async () => {
        process.env.CLIENT_URL = "https://app.test";
        AuthService.generateAccessAndRefreshTokens.mockResolvedValue({ accessToken: "at", refreshToken: "rt" });
        const req = mockRequest({ user: { _id: "u1" } });
        const res = mockResponse();
        await runController(controller.googleAuthSuccess, req, res);

        expect(AuthService.generateAccessAndRefreshTokens).toHaveBeenCalledWith("u1");
        expect(res.cookie).toHaveBeenCalledTimes(2);
        expect(res.redirect).toHaveBeenCalledWith("https://app.test/auth-success");
    });

    it("forgotPassword always responds 200 (no user enumeration)", async () => {
        AuthService.forgotPassword.mockResolvedValue(true);
        const req = mockRequest({ body: { email: "ghost@t.dev" } });
        const res = mockResponse();
        await runController(controller.forgotPassword, req, res);

        expect(AuthService.forgotPassword).toHaveBeenCalledWith("ghost@t.dev");
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("resetPassword resets with token and new password", async () => {
        AuthService.resetPassword.mockResolvedValue(true);
        const req = mockRequest({ body: { token: "raw", password: "newPw" } });
        const res = mockResponse();
        await runController(controller.resetPassword, req, res);
        expect(AuthService.resetPassword).toHaveBeenCalledWith("raw", "newPw");
    });

    it("getCurrentUser returns the session user and access token", async () => {
        const req = mockRequest({ user: { _id: "u1" }, cookies: { accessToken: "at" } });
        const res = mockResponse();
        await runController(controller.getCurrentUser, req, res);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: { user: { _id: "u1" }, accessToken: "at" } })
        );
    });
});
