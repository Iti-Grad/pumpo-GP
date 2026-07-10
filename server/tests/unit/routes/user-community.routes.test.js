import { describe, it, expect, vi } from "vitest";
import express from "express";
import request from "supertest";
import { passthroughMiddleware } from "../../helpers/routeMocks.js";

vi.mock("../../../middleware/auth.middleware.js", async () => {
    const { makeAuthMock } = await import("../../helpers/routeMocks.js");
    return makeAuthMock();
});
vi.mock("../../../middleware/permission.middleware.js", async () => {
    const { makePermissionMock } = await import("../../helpers/routeMocks.js");
    return makePermissionMock();
});
vi.mock("../../../middleware/validation.middleware.js", async () => {
    const { makeValidationMock } = await import("../../helpers/routeMocks.js");
    return makeValidationMock();
});
vi.mock("../../../validations/validation.schema.js", async () => {
    const { makeValidationMock } = await import("../../helpers/routeMocks.js");
    return { schemas: makeValidationMock().schemas };
});
vi.mock("../../../middleware/security.middleware.js", async () => {
    const { passthroughMiddleware } = await import("../../helpers/routeMocks.js");
    return { authRateLimiter: passthroughMiddleware("authRateLimiter") };
});
vi.mock("passport", async () => {
    const { passthroughMiddleware } = await import("../../helpers/routeMocks.js");
    return {
        default: {
            authenticate: (strategy) => passthroughMiddleware(`passport(${strategy})`),
        },
    };
});
vi.mock("../../../controllers/auth.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "registerUser", "verifyEmail", "loginUser", "logoutUser", "refreshAccessToken",
        "googleAuthSuccess", "forgotPassword", "resetPassword", "getCurrentUser",
    ]);
});
vi.mock("../../../controllers/user.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "getProfile", "updateProfile", "updateAddress", "uploadAvatar", "getCoaches", "getCoachById",
    ]);
});
vi.mock("../../../controllers/connection.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "sendRequest", "acceptRequest", "rejectRequest", "cancelRequest",
        "removeConnection", "getMyConnections", "getPendingRequests", "getSentRequests",
    ]);
});
vi.mock("../../../controllers/community.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "getPosts", "getPostById", "createPost", "updatePost", "deletePost",
        "toggleLike", "getComments", "addComment", "deleteComment",
    ]);
});
vi.mock("../../../controllers/payment.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "createCheckoutSession", "handleStripeWebhook", "handlePaymentSuccess", "verifySession",
        "getMyPayments", "getMyPaymentById", "getAllPaymentsForAdmin",
    ]);
});

const authRoutes = (await import("../../../routes/user/auth.routes.js")).default;
const userRoutes = (await import("../../../routes/user/user.routes.js")).default;
const connectionRoutes = (await import("../../../routes/connections/connection.routes.js")).default;
const communityRoutes = (await import("../../../routes/community/community.routes.js")).default;
const paymentRoutes = (await import("../../../routes/payment/payment.route.js")).default;

const app = express();
app.use(express.json());
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/connections", connectionRoutes);
app.use("/community", communityRoutes);
app.use("/payments", paymentRoutes);
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
});

const as = (role) => ({ "x-test-role": role });

describe("auth routes", () => {
    it("POST /auth/register is rate-limited and validated", async () => {
        const res = await request(app).post("/auth/register").send({});
        expect(res.body).toMatchObject({
            handler: "registerUser",
            mwChain: ["authRateLimiter", "validate"],
        });
    });

    it("POST /auth/login is rate-limited and validated", async () => {
        const res = await request(app).post("/auth/login").send({});
        expect(res.body).toMatchObject({ handler: "loginUser", mwChain: ["authRateLimiter", "validate"] });
    });

    it("public flows (verify-email, forgot/reset password, refresh) need no auth", async () => {
        expect((await request(app).post("/auth/verify-email").send({})).body.handler).toBe("verifyEmail");
        expect((await request(app).post("/auth/forgot-password").send({})).body.handler).toBe("forgotPassword");
        expect((await request(app).post("/auth/reset-password").send({})).body.handler).toBe("resetPassword");
        const refresh = await request(app).post("/auth/refresh-token").send({});
        expect(refresh.body).toMatchObject({ handler: "refreshAccessToken", mwChain: [] });
    });

    it("logout and current-user require a verified JWT", async () => {
        expect((await request(app).post("/auth/logout")).body.mwChain).toEqual(["verifyJWT"]);
        expect((await request(app).get("/auth/current-user")).body).toMatchObject({
            handler: "getCurrentUser",
            mwChain: ["verifyJWT"],
        });
    });

    it("google callback runs passport before the success handler", async () => {
        const res = await request(app).get("/auth/google/callback");
        expect(res.body).toMatchObject({ handler: "googleAuthSuccess", mwChain: ["passport(google)"] });
    });
});

describe("user routes", () => {
    it("coach browsing is public (no verifyJWT)", async () => {
        const list = await request(app).get("/users/coaches");
        expect(list.body).toMatchObject({ handler: "getCoaches", mwChain: [] });
        expect((await request(app).get("/users/coaches/abc")).body.handler).toBe("getCoachById");
    });

    it("profile routes require auth and validation where declared", async () => {
        expect((await request(app).get("/users/profile")).body.mwChain).toEqual(["verifyJWT"]);
        const update = await request(app).patch("/users/update-profile").send({});
        expect(update.body).toMatchObject({ handler: "updateProfile", mwChain: ["verifyJWT", "validate"] });
        const address = await request(app).post("/users/address").send({});
        expect(address.body).toMatchObject({ handler: "updateAddress", mwChain: ["verifyJWT", "validate"] });
    });

    it("PATCH /users/avatar goes through the multer wrapper to uploadAvatar", async () => {
        const res = await request(app).patch("/users/avatar").send({});
        expect(res.body.handler).toBe("uploadAvatar");
    });
});

describe("connection routes", () => {
    it("list routes resolve before the /:userId params", async () => {
        expect((await request(app).get("/connections")).body.handler).toBe("getMyConnections");
        expect((await request(app).get("/connections/pending")).body.handler).toBe("getPendingRequests");
        expect((await request(app).get("/connections/sent")).body.handler).toBe("getSentRequests");
    });

    it("action routes map to the right handlers", async () => {
        expect((await request(app).post("/connections/u2")).body.handler).toBe("sendRequest");
        expect((await request(app).patch("/connections/u2/accept")).body.handler).toBe("acceptRequest");
        expect((await request(app).delete("/connections/u2/reject")).body.handler).toBe("rejectRequest");
        expect((await request(app).delete("/connections/u2/cancel")).body.handler).toBe("cancelRequest");
        expect((await request(app).delete("/connections/u2")).body.handler).toBe("removeConnection");
    });

    it("all connection routes require auth", async () => {
        const res = await request(app).get("/connections");
        expect(res.body.mwChain).toContain("verifyJWT");
    });
});

describe("community routes", () => {
    it("feed routes require auth", async () => {
        expect((await request(app).get("/community/posts")).body).toMatchObject({
            handler: "getPosts", mwChain: ["verifyJWT"],
        });
        expect((await request(app).post("/community/posts").send({ content: "x" })).body.handler).toBe("createPost");
    });

    it("post mutations are ownership-guarded, reads are not", async () => {
        expect((await request(app).get("/community/posts/p1")).body.mwChain).toEqual(["verifyJWT"]);
        expect((await request(app).patch("/community/posts/p1").send({})).body.mwChain).toContain("checkOwnership(Post)");
        expect((await request(app).delete("/community/posts/p1")).body.mwChain).toContain("checkOwnership(Post)");
    });

    it("likes and comments map to their handlers", async () => {
        expect((await request(app).post("/community/posts/p1/like")).body.handler).toBe("toggleLike");
        expect((await request(app).get("/community/posts/p1/comments")).body.handler).toBe("getComments");
        expect((await request(app).post("/community/posts/p1/comments").send({})).body.handler).toBe("addComment");
        const delComment = await request(app).delete("/community/comments/c1");
        expect(delComment.body).toMatchObject({
            handler: "deleteComment",
            mwChain: ["verifyJWT", "checkOwnership(Comment)"],
        });
    });
});

describe("payment routes", () => {
    it("checkout session uses optional auth (guests allowed)", async () => {
        const res = await request(app).post("/payments/create-checkout-session").send({});
        expect(res.body).toMatchObject({ handler: "createCheckoutSession", mwChain: ["optionalAuth"] });
    });

    it("the Stripe webhook is unauthenticated", async () => {
        const res = await request(app).post("/payments/webhook").send({});
        expect(res.body).toMatchObject({ handler: "handleStripeWebhook", mwChain: [] });
    });

    it("success and verify-session require a JWT", async () => {
        expect((await request(app).get("/payments/success")).body.mwChain).toEqual(["verifyJWT"]);
        expect((await request(app).get("/payments/verify-session/cs_1")).body).toMatchObject({
            handler: "verifySession", mwChain: ["verifyJWT"],
        });
    });

    it("GET /payments/all is Admin-only", async () => {
        expect((await request(app).get("/payments/all").set(as("Admin"))).body.handler).toBe("getAllPaymentsForAdmin");
        expect((await request(app).get("/payments/all").set(as("Customer"))).status).toBe(403);
    });

    it("my-payments routes validate the query and require auth", async () => {
        const res = await request(app).get("/payments/my-payments");
        expect(res.body).toMatchObject({ handler: "getMyPayments", mwChain: ["verifyJWT", "validate(query)"] });
        expect((await request(app).get("/payments/my-payments/p1")).body.handler).toBe("getMyPaymentById");
    });
});
