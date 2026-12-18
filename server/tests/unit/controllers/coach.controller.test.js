import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../services/coach.service.js", () => ({
    CoachService: {
        getMyCustomers: vi.fn(),
        getCustomerDetails: vi.fn(),
        getCustomerLogs: vi.fn(),
        submitAdherenceScore: vi.fn(),
        getDashboardSummary: vi.fn(),
        getCustomerProgress: vi.fn(),
        getRecentActivity: vi.fn(),
        updateCustomerProfile: vi.fn(),
        createPackage: vi.fn(),
        updatePackage: vi.fn(),
        getMyPackages: vi.fn(),
        getCoachPackagesPublic: vi.fn(),
        getCoachPaymentById: vi.fn(),
    },
}));
vi.mock("../../../models/Payment.model.js", () => ({
    default: { find: vi.fn(), countDocuments: vi.fn(), aggregate: vi.fn() },
}));
vi.mock("../../../models/WorkoutLog.model.js", () => ({
    WorkoutLog: { findOne: vi.fn(), paginate: vi.fn() },
}));
vi.mock("../../../models/NutritionLog.model.js", () => ({
    NutritionLog: { findOne: vi.fn(), paginate: vi.fn() },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn(), findOneAndUpdate: vi.fn() },
}));

const { CoachService } = await import("../../../services/coach.service.js");
const Payment = (await import("../../../models/Payment.model.js")).default;
const { WorkoutLog } = await import("../../../models/WorkoutLog.model.js");
const { NutritionLog } = await import("../../../models/NutritionLog.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const controller = await import("../../../controllers/coach.controller.js");

const coachReq = (overrides = {}) => mockRequest({ user: { _id: "coach1", role: "Coach" }, ...overrides });

describe("coach.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("getMyCustomers forwards search/status/pagination", async () => {
        CoachService.getMyCustomers.mockResolvedValue({ docs: [] });
        const res = mockResponse();
        await runController(
            controller.getMyCustomers,
            coachReq({ query: { search: "jane", status: "active", page: "2", limit: "10" } }),
            res
        );
        expect(CoachService.getMyCustomers).toHaveBeenCalledWith("coach1", {
            search: "jane", status: "active", page: "2", limit: "10",
        });
    });

    it("getCustomerDetails passes customer and coach ids", async () => {
        CoachService.getCustomerDetails.mockResolvedValue({ _id: "u1" });
        const res = mockResponse();
        await runController(controller.getCustomerDetails, coachReq({ params: { id: "u1" } }), res);
        expect(CoachService.getCustomerDetails).toHaveBeenCalledWith("u1", "coach1");
    });

    it("getCustomerLogs passes the type filter", async () => {
        CoachService.getCustomerLogs.mockResolvedValue({ workouts: {} });
        const res = mockResponse();
        await runController(
            controller.getCustomerLogs,
            coachReq({ params: { id: "u1" }, query: { type: "workout" } }),
            res
        );
        expect(CoachService.getCustomerLogs).toHaveBeenCalledWith("u1", "coach1", expect.objectContaining({ type: "workout" }));
    });

    describe("submitAdherenceScore", () => {
        it("requires userId and weekStartDate", async () => {
            const res = mockResponse();
            const next = await runController(
                controller.submitAdherenceScore,
                coachReq({ body: { userId: "u1" } }),
                res
            );
            expectApiError(next, 400);
        });

        it("submits and returns 201", async () => {
            CoachService.submitAdherenceScore.mockResolvedValue({ _id: "s1" });
            const res = mockResponse();
            await runController(
                controller.submitAdherenceScore,
                coachReq({
                    body: {
                        userId: "u1", checkInId: "chk1", weekStartDate: "2026-07-06",
                        workoutAdherence: 80, nutritionAdherence: 90, aiFeedback: "good",
                    },
                }),
                res
            );
            expect(CoachService.submitAdherenceScore).toHaveBeenCalledWith("coach1", expect.objectContaining({
                userId: "u1", weekStartDate: "2026-07-06", aiFeedback: "good",
            }));
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    it("dashboard, progress, and activity endpoints delegate to CoachService", async () => {
        CoachService.getDashboardSummary.mockResolvedValue({});
        CoachService.getCustomerProgress.mockResolvedValue([]);
        CoachService.getRecentActivity.mockResolvedValue([]);

        await runController(controller.getDashboardSummary, coachReq(), mockResponse());
        await runController(
            controller.getCustomerProgress,
            coachReq({ params: { id: "u1" }, query: { period: "monthly" } }),
            mockResponse()
        );
        await runController(controller.getRecentActivity, coachReq(), mockResponse());

        expect(CoachService.getDashboardSummary).toHaveBeenCalledWith("coach1");
        expect(CoachService.getCustomerProgress).toHaveBeenCalledWith("u1", "coach1", "monthly");
        expect(CoachService.getRecentActivity).toHaveBeenCalledWith("coach1");
    });

    it("updateCustomerProfile delegates with the body", async () => {
        CoachService.updateCustomerProfile.mockResolvedValue({ _id: "u1" });
        const res = mockResponse();
        await runController(
            controller.updateCustomerProfile,
            coachReq({ params: { id: "u1" }, body: { weight: 70 } }),
            res
        );
        expect(CoachService.updateCustomerProfile).toHaveBeenCalledWith("u1", "coach1", { weight: 70 });
    });

    it("package endpoints delegate to CoachService", async () => {
        CoachService.createPackage.mockResolvedValue({ _id: "pkg1" });
        CoachService.updatePackage.mockResolvedValue({ _id: "pkg1" });
        CoachService.getMyPackages.mockResolvedValue([]);
        CoachService.getCoachPackagesPublic.mockResolvedValue([]);

        const createRes = mockResponse();
        await runController(controller.createPackage, coachReq({ body: { title: "Gold" } }), createRes);
        await runController(controller.updatePackage, coachReq({ params: { id: "pkg1" }, body: { price: 20 } }), mockResponse());
        await runController(controller.getMyPackages, coachReq(), mockResponse());
        await runController(controller.getCoachPackagesPublic, coachReq({ params: { coachId: "c9" } }), mockResponse());

        expect(CoachService.createPackage).toHaveBeenCalledWith("coach1", { title: "Gold" });
        expect(createRes.status).toHaveBeenCalledWith(201);
        expect(CoachService.updatePackage).toHaveBeenCalledWith("pkg1", "coach1", { price: 20 });
        expect(CoachService.getMyPackages).toHaveBeenCalledWith("coach1");
        expect(CoachService.getCoachPackagesPublic).toHaveBeenCalledWith("c9");
    });

    it("getCoachPaymentById delegates with coach scoping", async () => {
        CoachService.getCoachPaymentById.mockResolvedValue({ _id: "pay1" });
        const res = mockResponse();
        await runController(controller.getCoachPaymentById, coachReq({ params: { id: "pay1" } }), res);
        expect(CoachService.getCoachPaymentById).toHaveBeenCalledWith("coach1", "pay1");
    });

    describe("updateLogStatus", () => {
        it("rejects invalid status values", async () => {
            const res = mockResponse();
            const next = await runController(
                controller.updateLogStatus,
                coachReq({ params: { type: "workout", id: "w1" }, body: { status: "done" } }),
                res
            );
            expectApiError(next, 400);
        });

        it("throws 404 for logs not owned by the coach", async () => {
            WorkoutLog.findOne.mockResolvedValue(null);
            const res = mockResponse();
            const next = await runController(
                controller.updateLogStatus,
                coachReq({ params: { type: "workout", id: "w1" }, body: { status: "reviewed" } }),
                res
            );
            expectApiError(next, 404);
        });

        it("updates a workout log status", async () => {
            const log = { _id: "w1", status: "pending", save: vi.fn(async () => {}) };
            WorkoutLog.findOne.mockResolvedValue(log);
            const res = mockResponse();
            await runController(
                controller.updateLogStatus,
                coachReq({ params: { type: "workout", id: "w1" }, body: { status: "reviewed" } }),
                res
            );

            expect(WorkoutLog.findOne).toHaveBeenCalledWith({ _id: "w1", coachId: "coach1" });
            expect(log.status).toBe("reviewed");
            expect(log.save).toHaveBeenCalled();
        });

        it("targets the nutrition model for type=nutrition", async () => {
            const log = { _id: "n1", status: "pending", save: vi.fn(async () => {}) };
            NutritionLog.findOne.mockResolvedValue(log);
            const res = mockResponse();
            await runController(
                controller.updateLogStatus,
                coachReq({ params: { type: "nutrition", id: "n1" }, body: { status: "reviewed" } }),
                res
            );
            expect(NutritionLog.findOne).toHaveBeenCalled();
            expect(WorkoutLog.findOne).not.toHaveBeenCalled();
        });
    });

    describe("getCoachLogs", () => {
        it("paginates workout logs by default with client/status filters", async () => {
            WorkoutLog.paginate.mockResolvedValue({ docs: [], totalDocs: 0, page: 1, totalPages: 0 });
            const res = mockResponse();
            await runController(
                controller.getCoachLogs,
                coachReq({ query: { clientId: "u1", status: "pending", page: "2", limit: "5" } }),
                res
            );

            expect(WorkoutLog.paginate).toHaveBeenCalledWith(
                { coachId: "coach1", userId: "u1", status: "pending" },
                expect.objectContaining({ page: 2, limit: 5 })
            );
        });

        it("ignores status=all and switches model for nutrition", async () => {
            NutritionLog.paginate.mockResolvedValue({ docs: [], totalDocs: 0 });
            const res = mockResponse();
            await runController(
                controller.getCoachLogs,
                coachReq({ query: { type: "nutrition", status: "all" } }),
                res
            );
            expect(NutritionLog.paginate).toHaveBeenCalledWith({ coachId: "coach1" }, expect.any(Object));
        });
    });

    it("getCoachPayments returns docs, totals, and revenue", async () => {
        Payment.find.mockReturnValue(mockQuery([{ _id: "pay1" }]));
        Payment.countDocuments.mockResolvedValue(1);
        Payment.aggregate.mockResolvedValue([{ total: 500 }]);
        const res = mockResponse();
        await runController(controller.getCoachPayments, coachReq({ query: {} }), res);

        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({ total: 1, totalRevenue: 500, docs: [{ _id: "pay1" }] }),
        }));
    });

    it("getCoachProfile returns the profile or an empty object", async () => {
        Profile.findOne.mockReturnValue(mockQuery(null));
        const res = mockResponse();
        await runController(controller.getCoachProfile, coachReq(), res);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: {} }));
    });

    describe("updateCoachProfile", () => {
        it("rejects a blank fullName", async () => {
            const res = mockResponse();
            const next = await runController(
                controller.updateCoachProfile,
                coachReq({ body: { fullName: "   " } }),
                res
            );
            expectApiError(next, 400);
        });

        it("skips empty enum/number fields and coerces numerics", async () => {
            Profile.findOneAndUpdate.mockResolvedValue({ _id: "prof1" });
            const res = mockResponse();
            await runController(
                controller.updateCoachProfile,
                coachReq({
                    body: {
                        fullName: "Coach Jane",
                        gender: "",
                        age: "30",
                        experience: "",
                        certifications: ["cpt"],
                        socialLinks: { x: "url" },
                    },
                }),
                res
            );

            const update = Profile.findOneAndUpdate.mock.calls[0][1].$set;
            expect(update).toEqual({
                fullName: "Coach Jane",
                age: 30,
                certifications: ["cpt"],
                socialLinks: { x: "url" },
            });
        });

        it("throws 404 when the profile does not exist", async () => {
            Profile.findOneAndUpdate.mockResolvedValue(null);
            const res = mockResponse();
            const next = await runController(controller.updateCoachProfile, coachReq({ body: {} }), res);
            expectApiError(next, 404);
        });
    });
});
