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
vi.mock("../../../controllers/workout.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "createWorkoutLog", "getWorkoutLogs", "getWorkoutLogById", "updateWorkoutLog", "deleteWorkoutLog",
        "createWorkoutPlan", "getWorkoutPlans", "getWorkoutPlanById", "updateWorkoutPlan", "deleteWorkoutPlan",
    ]);
});
vi.mock("../../../controllers/nutrition.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock([
        "createNutritionLog", "getNutritionLogs", "getNutritionLogById", "updateNutritionLog", "deleteNutritionLog",
        "createNutritionPlan", "getNutritionPlans", "getNutritionPlanById", "updateNutritionPlan", "deleteNutritionPlan",
    ]);
});
vi.mock("../../../controllers/checkin.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["submitCheckin", "getCheckins", "getCheckinById", "updateCheckin", "deleteCheckin"]);
});
vi.mock("../../../controllers/aiAnalysis.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["getAnalysisByCheckinId"]);
});
vi.mock("../../../controllers/plan.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["createPlan", "getPlans", "getPlanById", "updatePlan", "deletePlan"]);
});
vi.mock("../../../controllers/progress.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["createProgressPhoto", "getProgressPhotos", "getProgressPhotoById", "deleteProgressPhoto"]);
});
vi.mock("../../../controllers/score.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["createScore", "getScores", "updateScore", "generateAIFeedback"]);
});
vi.mock("../../../controllers/knowledge.controller.js", async () => {
    const { makeControllerMock } = await import("../../helpers/routeMocks.js");
    return makeControllerMock(["addKnowledge", "getKnowledgeItems", "getKnowledgeById", "updateKnowledge", "deleteKnowledge"]);
});

const workoutRoutes = (await import("../../../routes/fitness/workout.routes.js")).default;
const nutritionRoutes = (await import("../../../routes/fitness/nutrition.routes.js")).default;
const checkinRoutes = (await import("../../../routes/fitness/checkin.routes.js")).default;
const planRoutes = (await import("../../../routes/fitness/plan.routes.js")).default;
const progressRoutes = (await import("../../../routes/fitness/progress.routes.js")).default;
const scoreRoutes = (await import("../../../routes/fitness/score.routes.js")).default;
const knowledgeRoutes = (await import("../../../routes/fitness/knowledge.routes.js")).default;

const app = express();
app.use(express.json());
app.use("/workout", workoutRoutes);
app.use("/nutrition", nutritionRoutes);
app.use("/checkin", checkinRoutes);
app.use("/plans", planRoutes);
app.use("/progress", progressRoutes);
app.use("/scores", scoreRoutes);
app.use("/knowledge", knowledgeRoutes);
// minimal error handler mirroring the app's shape
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
});

const as = (role) => ({ "x-test-role": role });

describe("workout routes", () => {
    it("POST /workout/logs requires auth and hits createWorkoutLog", async () => {
        const res = await request(app).post("/workout/logs").send({});
        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ handler: "createWorkoutLog", mwChain: ["verifyJWT"] });
    });

    it("GET /workout/logs/:id runs the WorkoutLog ownership check first", async () => {
        const res = await request(app).get("/workout/logs/abc");
        expect(res.body).toMatchObject({
            handler: "getWorkoutLogById",
            mwChain: ["verifyJWT", "checkOwnership(WorkoutLog)"],
        });
    });

    it("PATCH and DELETE /workout/logs/:id are ownership-guarded", async () => {
        const patch = await request(app).patch("/workout/logs/abc").send({});
        const del = await request(app).delete("/workout/logs/abc");
        expect(patch.body.handler).toBe("updateWorkoutLog");
        expect(del.body.handler).toBe("deleteWorkoutLog");
        expect(patch.body.mwChain).toContain("checkOwnership(WorkoutLog)");
    });

    it("POST /workout/plans allows Coach and validates the payload", async () => {
        const res = await request(app).post("/workout/plans").set(as("Coach")).send({});
        expect(res.body).toMatchObject({ handler: "createWorkoutPlan", role: "Coach" });
        expect(res.body.mwChain).toContain("validate");
    });

    it("POST /workout/plans rejects Customers with 403", async () => {
        const res = await request(app).post("/workout/plans").set(as("Customer")).send({});
        expect(res.status).toBe(403);
    });

    it("PATCH /workout/plans/:id chains role, then ownership", async () => {
        const res = await request(app).patch("/workout/plans/abc").set(as("Admin")).send({});
        expect(res.body).toMatchObject({
            handler: "updateWorkoutPlan",
            mwChain: ["verifyJWT", "checkOwnership(WorkoutPlan)"],
        });
    });
});

describe("nutrition routes", () => {
    it("wires log CRUD with ownership on id routes", async () => {
        expect((await request(app).post("/nutrition/logs").send({})).body.handler).toBe("createNutritionLog");
        expect((await request(app).get("/nutrition/logs")).body.handler).toBe("getNutritionLogs");
        const byId = await request(app).get("/nutrition/logs/abc");
        expect(byId.body).toMatchObject({
            handler: "getNutritionLogById",
            mwChain: ["verifyJWT", "checkOwnership(NutritionLog)"],
        });
    });

    it("restricts plan creation to Coach/Admin", async () => {
        expect((await request(app).post("/nutrition/plans").set(as("Coach")).send({})).body.handler).toBe("createNutritionPlan");
        expect((await request(app).post("/nutrition/plans").set(as("Customer")).send({})).status).toBe(403);
    });

    it("DELETE /nutrition/plans/:id chains role then ownership", async () => {
        const res = await request(app).delete("/nutrition/plans/abc").set(as("Admin"));
        expect(res.body).toMatchObject({
            handler: "deleteNutritionPlan",
            mwChain: ["verifyJWT", "checkOwnership(NutritionPlan)"],
        });
    });
});

describe("checkin routes", () => {
    it("POST / validates the check-in payload", async () => {
        const res = await request(app).post("/checkin").send({});
        expect(res.body).toMatchObject({ handler: "submitCheckin", mwChain: ["verifyJWT", "validate"] });
    });

    it("GET /:id/analysis routes to the AI analysis controller behind ownership", async () => {
        const res = await request(app).get("/checkin/abc/analysis");
        expect(res.body).toMatchObject({
            handler: "getAnalysisByCheckinId",
            mwChain: ["verifyJWT", "checkOwnership(CheckIn)"],
        });
    });
});

describe("plan routes", () => {
    it("POST / is Coach/Admin-only with validation", async () => {
        const coach = await request(app).post("/plans").set(as("Coach")).send({});
        expect(coach.body).toMatchObject({ handler: "createPlan" });
        expect(coach.body.mwChain).toContain("validate");
        expect((await request(app).post("/plans").set(as("Customer")).send({})).status).toBe(403);
    });

    it("GET routes are open to any authenticated role", async () => {
        expect((await request(app).get("/plans").set(as("Customer"))).body.handler).toBe("getPlans");
        expect((await request(app).get("/plans/abc").set(as("Customer"))).body.handler).toBe("getPlanById");
    });

    it("PUT and DELETE /:id are Coach/Admin-only", async () => {
        expect((await request(app).put("/plans/abc").set(as("Admin")).send({})).body.handler).toBe("updatePlan");
        expect((await request(app).delete("/plans/abc").set(as("Customer"))).status).toBe(403);
    });
});

describe("progress routes", () => {
    it("POST / validates the photo payload", async () => {
        const res = await request(app).post("/progress").send({});
        expect(res.body).toMatchObject({ handler: "createProgressPhoto", mwChain: ["verifyJWT", "validate"] });
    });

    it("id routes are ownership-guarded", async () => {
        const res = await request(app).get("/progress/abc");
        expect(res.body).toMatchObject({
            handler: "getProgressPhotoById",
            mwChain: ["verifyJWT", "checkOwnership(ProgressPhoto)"],
        });
    });
});

describe("score routes", () => {
    it("POST / is Coach/Admin-only", async () => {
        expect((await request(app).post("/scores").set(as("Coach")).send({})).body.handler).toBe("createScore");
        expect((await request(app).post("/scores").set(as("Customer")).send({})).status).toBe(403);
    });

    it("GET / is open to any authenticated user", async () => {
        expect((await request(app).get("/scores").set(as("Customer"))).body.handler).toBe("getScores");
    });

    it("POST /generate-feedback is Coach/Admin-only", async () => {
        expect((await request(app).post("/scores/generate-feedback").set(as("Admin")).send({})).body.handler).toBe("generateAIFeedback");
        expect((await request(app).post("/scores/generate-feedback").set(as("Customer")).send({})).status).toBe(403);
    });
});

describe("knowledge routes", () => {
    it("POST / is Coach/Admin-only and passes through multer + validation", async () => {
        const res = await request(app).post("/knowledge").set(as("Coach")).send({ title: "t" });
        expect(res.body).toMatchObject({ handler: "addKnowledge" });
        expect(res.body.mwChain).toContain("validate");
        expect((await request(app).post("/knowledge").set(as("Customer")).send({})).status).toBe(403);
    });

    it("GET routes are open to all authenticated roles", async () => {
        expect((await request(app).get("/knowledge").set(as("Customer"))).body.handler).toBe("getKnowledgeItems");
        expect((await request(app).get("/knowledge/abc").set(as("Customer"))).body.handler).toBe("getKnowledgeById");
    });

    it("PATCH and DELETE /:id are Coach/Admin-only", async () => {
        expect((await request(app).patch("/knowledge/abc").set(as("Admin")).send({})).body.handler).toBe("updateKnowledge");
        expect((await request(app).delete("/knowledge/abc").set(as("Customer"))).status).toBe(403);
    });
});
