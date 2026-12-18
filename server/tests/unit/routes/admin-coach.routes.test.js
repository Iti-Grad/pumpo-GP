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
vi.mock("../../../controllers/admin.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "getAdminSummary", "getAllUsers", "getUserById", "updateUserStatus", "hardDeleteUser",
        "getAllPayments", "getAllCoaches", "getCoachById", "updateCoachStatus",
        "getRevenueStats", "getUserGrowthStats",
        "manualAssignSubscription", "transferSubscription", "cancelSubscription",
        "getAnalysisStats", "getAllAnalyses", "getAnalysisById",
        "adminGetAllPosts", "adminGetPostById", "adminDeletePost", "adminGetPostComments", "adminDeleteComment",
    ]);
});
vi.mock("../../../controllers/coach.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "getMyCustomers", "getCustomerDetails", "getCustomerLogs", "submitAdherenceScore",
        "getDashboardSummary", "getCustomerProgress", "getRecentActivity", "updateCustomerProfile",
        "createPackage", "updatePackage", "getMyPackages", "getCoachPackagesPublic",
        "getCoachPayments", "getCoachPaymentById", "getCoachLogs", "updateLogStatus",
        "getCoachProfile", "updateCoachProfile",
    ]);
});

const adminRoutes = (await import("../../../routes/admin/admin.routes.js")).default;
const coachRoutes = (await import("../../../routes/coach/coach.routes.js")).default;

const app = express();
app.use(express.json());
app.use("/admin", adminRoutes);
app.use("/coach", coachRoutes);
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
});

const as = (role) => ({ "x-test-role": role });

describe("admin routes", () => {
    it("blocks every route for non-admins", async () => {
        expect((await request(app).get("/admin/summary").set(as("Coach"))).status).toBe(403);
        expect((await request(app).get("/admin/users").set(as("Customer"))).status).toBe(403);
    });

    it("routes dashboard and analytics endpoints", async () => {
        expect((await request(app).get("/admin/summary").set(as("Admin"))).body.handler).toBe("getAdminSummary");
        expect((await request(app).get("/admin/revenue-stats").set(as("Admin"))).body.handler).toBe("getRevenueStats");
        expect((await request(app).get("/admin/user-growth").set(as("Admin"))).body.handler).toBe("getUserGrowthStats");
    });

    it("routes user management endpoints with validation on mutations", async () => {
        expect((await request(app).get("/admin/users").set(as("Admin"))).body.handler).toBe("getAllUsers");
        expect((await request(app).get("/admin/users/u1").set(as("Admin"))).body.handler).toBe("getUserById");

        const status = await request(app).patch("/admin/users/u1/status").set(as("Admin")).send({});
        expect(status.body).toMatchObject({ handler: "updateUserStatus" });
        expect(status.body.mwChain).toContain("validate");

        const del = await request(app).delete("/admin/users/u1").set(as("Admin")).send({});
        expect(del.body.handler).toBe("hardDeleteUser");
        expect(del.body.mwChain).toContain("validate");
    });

    it("routes coach management endpoints", async () => {
        expect((await request(app).get("/admin/coaches").set(as("Admin"))).body.handler).toBe("getAllCoaches");
        expect((await request(app).get("/admin/coaches/c1").set(as("Admin"))).body.handler).toBe("getCoachById");
        expect((await request(app).patch("/admin/coaches/c1/status").set(as("Admin")).send({})).body.handler).toBe("updateCoachStatus");
    });

    it("routes subscription overrides with validation", async () => {
        const assign = await request(app).post("/admin/subscriptions/assign").set(as("Admin")).send({});
        expect(assign.body).toMatchObject({ handler: "manualAssignSubscription" });
        expect(assign.body.mwChain).toContain("validate");
        expect((await request(app).post("/admin/subscriptions/transfer").set(as("Admin")).send({})).body.handler).toBe("transferSubscription");
        expect((await request(app).post("/admin/subscriptions/cancel").set(as("Admin")).send({})).body.handler).toBe("cancelSubscription");
    });

    it("routes analysis endpoints with /stats before /:id", async () => {
        expect((await request(app).get("/admin/analyses/stats").set(as("Admin"))).body.handler).toBe("getAnalysisStats");
        expect((await request(app).get("/admin/analyses").set(as("Admin"))).body.handler).toBe("getAllAnalyses");
        expect((await request(app).get("/admin/analyses/a1").set(as("Admin"))).body.handler).toBe("getAnalysisById");
    });

    it("routes payment and community moderation endpoints", async () => {
        expect((await request(app).get("/admin/payments").set(as("Admin"))).body.handler).toBe("getAllPayments");
        expect((await request(app).get("/admin/posts").set(as("Admin"))).body.handler).toBe("adminGetAllPosts");
        expect((await request(app).get("/admin/posts/p1").set(as("Admin"))).body.handler).toBe("adminGetPostById");
        expect((await request(app).delete("/admin/posts/p1").set(as("Admin"))).body.handler).toBe("adminDeletePost");
        expect((await request(app).get("/admin/posts/p1/comments").set(as("Admin"))).body.handler).toBe("adminGetPostComments");
        expect((await request(app).delete("/admin/comments/c1").set(as("Admin"))).body.handler).toBe("adminDeleteComment");
    });
});

describe("coach routes", () => {
    it("public package browsing is open to customers", async () => {
        const res = await request(app).get("/coach/packages/public/c1").set(as("Customer"));
        expect(res.body).toMatchObject({ handler: "getCoachPackagesPublic", role: "Customer" });
        expect(res.body.mwChain).toContain("validate(params)");
    });

    it("everything below the role gate rejects customers", async () => {
        expect((await request(app).get("/coach/my-customers").set(as("Customer"))).status).toBe(403);
        expect((await request(app).get("/coach/dashboard-summary").set(as("Customer"))).status).toBe(403);
        expect((await request(app).post("/coach/packages").set(as("Customer")).send({})).status).toBe(403);
    });

    it("routes coach dashboard endpoints", async () => {
        expect((await request(app).get("/coach/my-customers").set(as("Coach"))).body.handler).toBe("getMyCustomers");
        expect((await request(app).get("/coach/dashboard-summary").set(as("Coach"))).body.handler).toBe("getDashboardSummary");
        expect((await request(app).get("/coach/recent-activity").set(as("Coach"))).body.handler).toBe("getRecentActivity");
    });

    it("routes package and payment management", async () => {
        expect((await request(app).post("/coach/packages").set(as("Coach")).send({})).body.handler).toBe("createPackage");
        expect((await request(app).patch("/coach/packages/pkg1").set(as("Coach")).send({})).body.handler).toBe("updatePackage");
        expect((await request(app).get("/coach/packages").set(as("Coach"))).body.handler).toBe("getMyPackages");
        expect((await request(app).get("/coach/payments").set(as("Coach"))).body.handler).toBe("getCoachPayments");
        expect((await request(app).get("/coach/payments/pay1").set(as("Coach"))).body.handler).toBe("getCoachPaymentById");
    });

    it("routes profile and log review endpoints", async () => {
        expect((await request(app).get("/coach/profile").set(as("Coach"))).body.handler).toBe("getCoachProfile");
        expect((await request(app).patch("/coach/profile").set(as("Coach")).send({})).body.handler).toBe("updateCoachProfile");
        expect((await request(app).get("/coach/logs").set(as("Coach"))).body.handler).toBe("getCoachLogs");
        expect((await request(app).patch("/coach/logs/workout/w1/status").set(as("Coach")).send({})).body.handler).toBe("updateLogStatus");
    });

    it("customer resource routes carry the User ownership check", async () => {
        const details = await request(app).get("/coach/customer-details/u1").set(as("Coach"));
        expect(details.body).toMatchObject({ handler: "getCustomerDetails" });
        expect(details.body.mwChain).toContain("checkOwnership(User)");

        const progress = await request(app).get("/coach/customer-progress/u1").set(as("Coach"));
        expect(progress.body.mwChain).toContain("checkOwnership(User)");

        const score = await request(app).post("/coach/adherence-score").set(as("Coach")).send({});
        expect(score.body).toMatchObject({ handler: "submitAdherenceScore" });
        expect(score.body.mwChain).toContain("checkOwnership(User)");
    });
});
