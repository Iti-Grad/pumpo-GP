import { describe, it, expect, vi, beforeEach } from "vitest";
import crypto from "crypto";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/User.model.js", () => ({
    User: {
        findById: vi.fn(),
        findOne: vi.fn(),
        create: vi.fn(),
        findByIdAndUpdate: vi.fn(),
    },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { create: vi.fn(), findOne: vi.fn() },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: { sendNotification: vi.fn(async () => ({})) },
}));
vi.mock("../../../services/email.service.js", () => ({
    sendEmail: vi.fn(async () => ({})),
}));
vi.mock("jsonwebtoken", () => ({
    default: { verify: vi.fn() },
}));

const { User } = await import("../../../models/User.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { sendEmail } = await import("../../../services/email.service.js");
const jwt = (await import("jsonwebtoken")).default;
const { AuthService } = await import("../../../services/auth.service.js");

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

describe("AuthService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "log").mockImplementation(() => {});
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    describe("generateAccessAndRefreshTokens", () => {
        it("returns fresh tokens and persists the refresh token without validation", async () => {
            const user = {
                generateAccessToken: vi.fn().mockReturnValue("access"),
                generateRefreshToken: vi.fn().mockReturnValue("refresh"),
                save: vi.fn().mockResolvedValue(true),
            };
            User.findById.mockResolvedValue(user);

            const tokens = await AuthService.generateAccessAndRefreshTokens("u1");

            expect(tokens).toEqual({ accessToken: "access", refreshToken: "refresh" });
            expect(user.refreshToken).toBe("refresh");
            expect(user.save).toHaveBeenCalledWith({ validateBeforeSave: false });
        });

        it("wraps failures in a 500 ApiError", async () => {
            User.findById.mockRejectedValue(new Error("db down"));
            await expect(AuthService.generateAccessAndRefreshTokens("u1")).rejects.toMatchObject({ statusCode: 500 });
        });
    });

    describe("registerUser", () => {
        const input = { fullName: "Jane Doe", email: "j@t.dev", username: "jane", password: "pw", phoneNumber: "0100" };

        it("throws 409 when email or username is taken", async () => {
            User.findOne.mockResolvedValue({ _id: "existing" });
            await expect(AuthService.registerUser(input)).rejects.toMatchObject({ statusCode: 409 });
            expect(User.create).not.toHaveBeenCalled();
        });

        it("creates the user + profile, notifies admins, and sends a verification email", async () => {
            User.findOne.mockResolvedValue(null);
            User.create.mockResolvedValue({ _id: "u1", role: "Customer" });
            Profile.create.mockResolvedValue({});
            const createdUser = {
                _id: "u1",
                username: "jane",
                email: "j@t.dev",
                role: "Customer",
                isEmailVerified: false,
                profile: { fullName: "Jane Doe", phoneNumber: "0100" },
                createdAt: "2026-01-01",
            };
            User.findById.mockReturnValue(mockQuery(createdUser));

            const result = await AuthService.registerUser(input);

            expect(User.create).toHaveBeenCalledWith(expect.objectContaining({
                email: "j@t.dev",
                username: "jane",
                role: "Customer",
                emailVerificationToken: expect.stringMatching(/^[a-f0-9]{64}$/),
            }));
            expect(Profile.create).toHaveBeenCalledWith({ userId: "u1", fullName: "Jane Doe", phoneNumber: "0100" });
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "admins", "u1", "USER_REGISTERED",
                expect.any(String), expect.stringContaining("Jane Doe"), expect.any(Object)
            );
            expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({
                email: "j@t.dev",
                subject: expect.stringContaining("Verify"),
            }));
            expect(result).toMatchObject({ _id: "u1", fullName: "Jane Doe", role: "Customer" });
        });

        it("registers successfully even if the verification email fails", async () => {
            User.findOne.mockResolvedValue(null);
            User.create.mockResolvedValue({ _id: "u1", role: "Customer" });
            Profile.create.mockResolvedValue({});
            User.findById.mockReturnValue(mockQuery({ _id: "u1", username: "jane", profile: {} }));
            sendEmail.mockRejectedValue(new Error("smtp down"));

            await expect(AuthService.registerUser(input)).resolves.toMatchObject({ _id: "u1" });
        });

        it("throws 500 when the created user cannot be re-fetched", async () => {
            User.findOne.mockResolvedValue(null);
            User.create.mockResolvedValue({ _id: "u1" });
            Profile.create.mockResolvedValue({});
            User.findById.mockReturnValue(mockQuery(null));

            await expect(AuthService.registerUser(input)).rejects.toMatchObject({ statusCode: 500 });
        });
    });

    describe("verifyEmail", () => {
        it("throws 400 without a token", async () => {
            await expect(AuthService.verifyEmail()).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 400 for an invalid or expired token", async () => {
            User.findOne.mockResolvedValue(null);
            await expect(AuthService.verifyEmail("bad-token")).rejects.toMatchObject({ statusCode: 400 });
        });

        it("marks the user verified and clears token fields", async () => {
            const user = { save: vi.fn().mockResolvedValue(true) };
            User.findOne.mockResolvedValue(user);

            await expect(AuthService.verifyEmail("  raw-token  ")).resolves.toBe(true);

            expect(User.findOne).toHaveBeenCalledWith({
                emailVerificationToken: sha256("raw-token"),
                emailVerificationExpiry: { $gt: expect.any(Date) },
            });
            expect(user.isEmailVerified).toBe(true);
            expect(user.emailVerificationToken).toBeUndefined();
            expect(user.save).toHaveBeenCalledWith({ validateBeforeSave: false });
        });
    });

    describe("loginUser", () => {
        const makeUser = (overrides = {}) => ({
            _id: "u1",
            isPasswordCorrect: vi.fn().mockResolvedValue(true),
            generateAccessToken: vi.fn().mockReturnValue("access"),
            generateRefreshToken: vi.fn().mockReturnValue("refresh"),
            save: vi.fn().mockResolvedValue(true),
            ...overrides,
        });

        it("throws 400 when no identifier is provided", async () => {
            await expect(AuthService.loginUser({ password: "pw" })).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 401 for an unknown user", async () => {
            User.findOne.mockReturnValue(mockQuery(null));
            await expect(AuthService.loginUser({ email: "x@t.dev", password: "pw" })).rejects.toMatchObject({ statusCode: 401 });
        });

        it("throws 401 for a wrong password", async () => {
            const user = makeUser({ isPasswordCorrect: vi.fn().mockResolvedValue(false) });
            User.findOne.mockReturnValue(mockQuery(user));
            await expect(AuthService.loginUser({ email: "x@t.dev", password: "bad" })).rejects.toMatchObject({ statusCode: 401 });
        });

        it("throws 403 for deleted accounts", async () => {
            User.findOne.mockReturnValue(mockQuery(makeUser({ isDeleted: true })));
            await expect(AuthService.loginUser({ email: "x@t.dev", password: "pw" })).rejects.toMatchObject({ statusCode: 403 });
        });

        it("throws 403 for restricted accounts with the reason", async () => {
            User.findOne.mockReturnValue(mockQuery(makeUser({ isRestricted: true, restrictionReason: "Spam" })));
            await expect(AuthService.loginUser({ email: "x@t.dev", password: "pw" })).rejects.toMatchObject({
                statusCode: 403,
                message: expect.stringContaining("Spam"),
            });
        });

        it("logs in with email and returns tokens plus the populated user", async () => {
            const user = makeUser();
            const loggedInUser = { _id: "u1", profile: {} };
            User.findOne.mockReturnValue(mockQuery(user));
            // generateAccessAndRefreshTokens then re-fetch
            User.findById
                .mockResolvedValueOnce(user)
                .mockReturnValueOnce(mockQuery(loggedInUser));

            const result = await AuthService.loginUser({ email: "x@t.dev", password: "pw" });

            expect(User.findOne).toHaveBeenCalledWith({ $or: [{ email: "x@t.dev" }] });
            expect(result).toEqual({ user: loggedInUser, accessToken: "access", refreshToken: "refresh" });
        });

        it("resolves phone logins through the profile", async () => {
            Profile.findOne.mockReturnValue(mockQuery({ userId: "u7" }));
            const user = makeUser({ _id: "u7" });
            User.findOne.mockReturnValue(mockQuery(user));
            User.findById
                .mockResolvedValueOnce(user)
                .mockReturnValueOnce(mockQuery({ _id: "u7" }));

            await AuthService.loginUser({ phoneNumber: "0100", password: "pw" });

            expect(Profile.findOne).toHaveBeenCalledWith({ phoneNumber: "0100" });
            expect(User.findOne).toHaveBeenCalledWith({ $or: [{ _id: "u7" }] });
        });
    });

    describe("logoutUser", () => {
        it("unsets the stored refresh token", async () => {
            User.findByIdAndUpdate.mockResolvedValue({});
            await AuthService.logoutUser("u1");
            expect(User.findByIdAndUpdate).toHaveBeenCalledWith(
                "u1",
                { $unset: { refreshToken: 1 } },
                { new: true }
            );
        });
    });

    describe("refreshAccessToken", () => {
        it("rotates tokens for a valid refresh token", async () => {
            jwt.verify.mockReturnValue({ _id: "u1" });
            const user = {
                _id: "u1",
                refreshToken: "old-refresh",
                generateAccessToken: vi.fn().mockReturnValue("new-access"),
                generateRefreshToken: vi.fn().mockReturnValue("new-refresh"),
                save: vi.fn().mockResolvedValue(true),
            };
            User.findById
                .mockReturnValueOnce(mockQuery(user))
                .mockResolvedValueOnce(user);

            const result = await AuthService.refreshAccessToken("old-refresh");
            expect(result).toEqual({ accessToken: "new-access", refreshToken: "new-refresh" });
        });

        it("throws 401 when the token does not match the stored one", async () => {
            jwt.verify.mockReturnValue({ _id: "u1" });
            User.findById.mockReturnValue(mockQuery({ _id: "u1", refreshToken: "different" }));

            await expect(AuthService.refreshAccessToken("stale")).rejects.toMatchObject({
                statusCode: 401,
                message: expect.stringContaining("expired or used"),
            });
        });

        it("throws 401 when jwt verification fails", async () => {
            jwt.verify.mockImplementation(() => { throw new Error("jwt malformed"); });
            await expect(AuthService.refreshAccessToken("garbage")).rejects.toMatchObject({ statusCode: 401 });
        });

        it("throws 401 when the user no longer exists", async () => {
            jwt.verify.mockReturnValue({ _id: "ghost" });
            User.findById.mockReturnValue(mockQuery(null));
            await expect(AuthService.refreshAccessToken("token")).rejects.toMatchObject({ statusCode: 401 });
        });
    });

    describe("forgotPassword", () => {
        it("returns true silently for unknown emails (no enumeration)", async () => {
            User.findOne.mockResolvedValue(null);
            await expect(AuthService.forgotPassword("ghost@t.dev")).resolves.toBe(true);
            expect(sendEmail).not.toHaveBeenCalled();
        });

        it("stores a hashed reset token and emails the raw one", async () => {
            const user = { email: "x@t.dev", save: vi.fn().mockResolvedValue(true) };
            User.findOne.mockResolvedValue(user);
            sendEmail.mockResolvedValue({});

            await AuthService.forgotPassword("x@t.dev");

            expect(user.passwordResetToken).toMatch(/^[a-f0-9]{64}$/);
            expect(user.save).toHaveBeenCalledWith({ validateBeforeSave: false });
            const emailArgs = sendEmail.mock.calls[0][0];
            expect(emailArgs.email).toBe("x@t.dev");
            const rawToken = emailArgs.message.match(/token=([a-f0-9]+)/)[1];
            expect(sha256(rawToken)).toBe(user.passwordResetToken);
        });
    });

    describe("resetPassword", () => {
        it("throws 400 without a token", async () => {
            await expect(AuthService.resetPassword(null, "new")).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 400 for an invalid or expired token", async () => {
            User.findOne.mockResolvedValue(null);
            await expect(AuthService.resetPassword("bad", "new")).rejects.toMatchObject({ statusCode: 400 });
        });

        it("sets the new password and clears reset fields", async () => {
            const user = { save: vi.fn().mockResolvedValue(true) };
            User.findOne.mockResolvedValue(user);

            await expect(AuthService.resetPassword("raw", "newPw")).resolves.toBe(true);

            expect(User.findOne).toHaveBeenCalledWith({
                passwordResetToken: sha256("raw"),
                passwordResetExpiry: { $gt: expect.any(Date) },
            });
            expect(user.password).toBe("newPw");
            expect(user.passwordResetToken).toBeUndefined();
            expect(user.save).toHaveBeenCalled();
        });
    });
});
