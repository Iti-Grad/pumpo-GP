import { describe, it, expect, vi } from "vitest";
import express from "express";
import request from "supertest";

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
vi.mock("../../../controllers/analysis.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["generateMonthlyAnalysis"]);
});
vi.mock("../../../controllers/recommendation.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["generateRecommendations"]);
});
vi.mock("../../../controllers/planAdjustment.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["generatePlanAdjustment", "approvePlanAdjustment", "rejectPlanAdjustment"]);
});
vi.mock("../../../controllers/notification.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "getNotifications", "markNotificationAsRead", "markAllNotificationsAsRead",
        "adminDeleteAllForUser", "adminDeleteOneForUser", "test_notify_diff_addmins",
    ]);
});
vi.mock("../../../controllers/analytics.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["getWorkoutLogsAnalytics", "getNutritionLogsAnalytics", "getMonthlyContext"]);
});

const analysisRoutes = (await import("../../../routes/analysis.routes.js")).default;
const recommendationRoutes = (await import("../../../routes/recommendation.routes.js")).default;
const { generationRouter, approvalRouter } = await import("../../../routes/planAdjustment.routes.js");
const notificationRoutes = (await import("../../../routes/notification.routes.js")).default;
const analyticsRoutes = (await import("../../../routes/analysis/analytics.routes.js")).default;

const app = express();
app.use(express.json());
app.use("/analysis", analysisRoutes);
app.use("/analysis", recommendationRoutes);
app.use("/analysis", generationRouter);
app.use("/plan-adjustments", approvalRouter);
app.use("/notifications", notificationRoutes);
app.use("/analytics", analyticsRoutes);
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
});

const as = (role) => ({ "x-test-role": role });

describe("analysis routes", () => {
    it("POST /analysis/:customerId validates params and checks coach-customer access", async () => {
        const res = await request(app).post("/analysis/u1").set(as("Coach")).send({});
        expect(res.body).toMatchObject({
            handler: "generateMonthlyAnalysis",
            mwChain: ["verifyJWT", "validate(params)", "checkCoachCustomerAccess(customerId)"],
        });
    });
});

describe("recommendation routes", () => {
    it("POST /analysis/:customerId/recommendations chains access control", async () => {
        const res = await request(app).post("/analysis/u1/recommendations").set(as("Coach")).send({});
        expect(res.body.handler).toBe("generateRecommendations");
        // sibling routers mounted at /analysis also stack their verifyJWT before this one matches
        expect(res.body.mwChain).toContain("verifyJWT");
        expect(res.body.mwChain.slice(-2)).toEqual(["validate(params)", "checkCoachCustomerAccess(customerId)"]);
    });
});

describe("plan adjustment routes", () => {
    it("generation route checks coach-customer access", async () => {
        const res = await request(app).post("/analysis/u1/plan-adjustment").set(as("Coach")).send({});
        expect(res.body.handler).toBe("generatePlanAdjustment");
        expect(res.body.mwChain).toContain("verifyJWT");
        expect(res.body.mwChain.slice(-2)).toEqual(["validate(params)", "checkCoachCustomerAccess(customerId)"]);
    });

    it("approve and reject routes check adjustment access", async () => {
        const approve = await request(app).post("/plan-adjustments/adj1/approve").set(as("Coach")).send({});
        expect(approve.body).toMatchObject({
            handler: "approvePlanAdjustment",
            mwChain: ["verifyJWT", "validate(params)", "checkCoachAdjustmentAccess(adjustmentId)"],
        });

        const reject = await request(app).post("/plan-adjustments/adj1/reject").set(as("Coach")).send({});
        expect(reject.body.handler).toBe("rejectPlanAdjustment");
    });
});

describe("notification routes", () => {
    it("admin deletion routes are Admin-only", async () => {
        expect((await request(app).delete("/notifications/admin/users/u1").set(as("Admin"))).body.handler).toBe("adminDeleteAllForUser");
        expect((await request(app).delete("/notifications/admin/users/u1/n1").set(as("Admin"))).body.handler).toBe("adminDeleteOneForUser");
        expect((await request(app).delete("/notifications/admin/users/u1").set(as("Customer"))).status).toBe(403);
    });

    it("user routes require auth and map correctly", async () => {
        expect((await request(app).get("/notifications")).body).toMatchObject({
            handler: "getNotifications", mwChain: ["verifyJWT"],
        });
        expect((await request(app).patch("/notifications/read-all")).body.handler).toBe("markAllNotificationsAsRead");
        expect((await request(app).patch("/notifications/n1/read")).body.handler).toBe("markNotificationAsRead");
    });
});

describe("analytics routes", () => {
    it("workout and nutrition analytics require auth only (authorization is inline)", async () => {
        expect((await request(app).get("/analytics/workouts")).body).toMatchObject({
            handler: "getWorkoutLogsAnalytics", mwChain: ["verifyJWT"],
        });
        expect((await request(app).get("/analytics/nutrition")).body.handler).toBe("getNutritionLogsAnalytics");
    });

    it("context route validates the userId param", async () => {
        const res = await request(app).get("/analytics/context/u1");
        expect(res.body).toMatchObject({
            handler: "getMonthlyContext",
            mwChain: ["verifyJWT", "validate(params)"],
        });
    });
});
