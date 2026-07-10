import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/admin.service.js", () => ({
    AdminService: {
        getSummary: vi.fn(),
        getAllUsers: vi.fn(),
        getUserById: vi.fn(),
        updateUserStatus: vi.fn(),
        hardDeleteUser: vi.fn(),
        getAllPayments: vi.fn(),
        getAllCoaches: vi.fn(),
        getCoachById: vi.fn(),
        updateCoachStatus: vi.fn(),
        getRevenueStats: vi.fn(),
        getUserGrowthStats: vi.fn(),
        manualAssignSubscription: vi.fn(),
        transferSubscription: vi.fn(),
        cancelSubscription: vi.fn(),
        getAnalysisStats: vi.fn(),
        getAllAnalyses: vi.fn(),
        getAnalysisById: vi.fn(),
    },
}));
vi.mock("../../../services/community.service.js", () => ({
    CommunityService: {
        adminGetAllPosts: vi.fn(),
        adminGetPostById: vi.fn(),
        deletePost: vi.fn(),
        getComments: vi.fn(),
        deleteComment: vi.fn(),
    },
}));

const { AdminService } = await import("../../../services/admin.service.js");
const { CommunityService } = await import("../../../services/community.service.js");
const controller = await import("../../../controllers/admin.controller.js");

const adminReq = (overrides = {}) => mockRequest({ user: { _id: "admin1", role: "Admin" }, ...overrides });

describe("admin.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("getAdminSummary returns dashboard data", async () => {
        AdminService.getSummary.mockResolvedValue({ stats: {} });
        const res = mockResponse();
        await runController(controller.getAdminSummary, adminReq(), res);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: { stats: {} } }));
    });

    it("getAllUsers forwards pagination and filters", async () => {
        AdminService.getAllUsers.mockResolvedValue({ docs: [] });
        const res = mockResponse();
        await runController(
            controller.getAllUsers,
            adminReq({ query: { page: "2", limit: "10", role: "Coach", search: "jane" } }),
            res
        );
        expect(AdminService.getAllUsers).toHaveBeenCalledWith({ page: "2", limit: "10", role: "Coach", search: "jane" });
    });

    it("getUserById fetches by param", async () => {
        AdminService.getUserById.mockResolvedValue({ _id: "u1" });
        const res = mockResponse();
        await runController(controller.getUserById, adminReq({ params: { id: "u1" } }), res);
        expect(AdminService.getUserById).toHaveBeenCalledWith("u1");
    });

    it("updateUserStatus passes status flags and the admin id", async () => {
        AdminService.updateUserStatus.mockResolvedValue({ _id: "u1" });
        const res = mockResponse();
        await runController(
            controller.updateUserStatus,
            adminReq({ params: { id: "u1" }, body: { isRestricted: true, restrictionReason: "Spam" } }),
            res
        );
        expect(AdminService.updateUserStatus).toHaveBeenCalledWith(
            "u1",
            { isDeleted: undefined, isRestricted: true, restrictionReason: "Spam" },
            "admin1"
        );
    });

    it("hardDeleteUser passes the confirmation text and admin id", async () => {
        AdminService.hardDeleteUser.mockResolvedValue();
        const res = mockResponse();
        await runController(
            controller.hardDeleteUser,
            adminReq({ params: { id: "u1" }, body: { confirm: "jane" } }),
            res
        );
        expect(AdminService.hardDeleteUser).toHaveBeenCalledWith("u1", "jane", "admin1");
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("getAllPayments forwards status filter", async () => {
        AdminService.getAllPayments.mockResolvedValue({ payments: [] });
        const res = mockResponse();
        await runController(controller.getAllPayments, adminReq({ query: { status: "completed" } }), res);
        expect(AdminService.getAllPayments).toHaveBeenCalledWith(
            expect.objectContaining({ status: "completed" })
        );
    });

    it("coach management endpoints delegate to AdminService", async () => {
        AdminService.getAllCoaches.mockResolvedValue({ docs: [] });
        AdminService.getCoachById.mockResolvedValue({ _id: "c1" });
        AdminService.updateCoachStatus.mockResolvedValue({ _id: "c1" });

        await runController(controller.getAllCoaches, adminReq({ query: { search: "x" } }), mockResponse());
        await runController(controller.getCoachById, adminReq({ params: { id: "c1" } }), mockResponse());
        await runController(
            controller.updateCoachStatus,
            adminReq({ params: { id: "c1" }, body: { isDeleted: true } }),
            mockResponse()
        );

        expect(AdminService.getAllCoaches).toHaveBeenCalledWith(expect.objectContaining({ search: "x" }));
        expect(AdminService.getCoachById).toHaveBeenCalledWith("c1");
        expect(AdminService.updateCoachStatus).toHaveBeenCalledWith(
            "c1", expect.objectContaining({ isDeleted: true }), "admin1"
        );
    });

    it("stats endpoints pass the period through", async () => {
        AdminService.getRevenueStats.mockResolvedValue([]);
        AdminService.getUserGrowthStats.mockResolvedValue([]);

        await runController(controller.getRevenueStats, adminReq({ query: { period: "weekly" } }), mockResponse());
        await runController(controller.getUserGrowthStats, adminReq({ query: { period: "daily" } }), mockResponse());

        expect(AdminService.getRevenueStats).toHaveBeenCalledWith("weekly");
        expect(AdminService.getUserGrowthStats).toHaveBeenCalledWith("daily");
    });

    describe("subscription management", () => {
        it("manualAssignSubscription requires customerId and coachId", async () => {
            const res = mockResponse();
            const next = await runController(
                controller.manualAssignSubscription,
                adminReq({ body: { customerId: "u1" } }),
                res
            );
            expectApiError(next, 400);
            expect(AdminService.manualAssignSubscription).not.toHaveBeenCalled();
        });

        it("manualAssignSubscription returns 201 on success", async () => {
            AdminService.manualAssignSubscription.mockResolvedValue({ _id: "sub1" });
            const res = mockResponse();
            await runController(
                controller.manualAssignSubscription,
                adminReq({ body: { customerId: "u1", coachId: "c1", packageId: "pkg1", durationDays: 30 } }),
                res
            );
            expect(AdminService.manualAssignSubscription).toHaveBeenCalledWith({
                customerId: "u1", coachId: "c1", packageId: "pkg1", durationDays: 30,
            });
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("transferSubscription requires customerId and newCoachId", async () => {
            const res = mockResponse();
            const next = await runController(controller.transferSubscription, adminReq({ body: {} }), res);
            expectApiError(next, 400);
        });

        it("transferSubscription delegates on success", async () => {
            AdminService.transferSubscription.mockResolvedValue({ _id: "sub1" });
            const res = mockResponse();
            await runController(
                controller.transferSubscription,
                adminReq({ body: { customerId: "u1", newCoachId: "c2" } }),
                res
            );
            expect(AdminService.transferSubscription).toHaveBeenCalledWith("u1", "c2");
        });

        it("cancelSubscription requires customerId", async () => {
            const res = mockResponse();
            const next = await runController(controller.cancelSubscription, adminReq({ body: {} }), res);
            expectApiError(next, 400);
        });

        it("cancelSubscription delegates on success", async () => {
            AdminService.cancelSubscription.mockResolvedValue({ _id: "sub1" });
            const res = mockResponse();
            await runController(controller.cancelSubscription, adminReq({ body: { customerId: "u1" } }), res);
            expect(AdminService.cancelSubscription).toHaveBeenCalledWith("u1");
        });
    });

    it("analysis endpoints delegate to AdminService", async () => {
        AdminService.getAnalysisStats.mockResolvedValue({});
        AdminService.getAllAnalyses.mockResolvedValue({ docs: [] });
        AdminService.getAnalysisById.mockResolvedValue({ _id: "a1" });

        await runController(controller.getAnalysisStats, adminReq(), mockResponse());
        await runController(
            controller.getAllAnalyses,
            adminReq({ query: { riskLevel: "high", search: "jane" } }),
            mockResponse()
        );
        await runController(controller.getAnalysisById, adminReq({ params: { id: "a1" } }), mockResponse());

        expect(AdminService.getAnalysisStats).toHaveBeenCalled();
        expect(AdminService.getAllAnalyses).toHaveBeenCalledWith(
            expect.objectContaining({ riskLevel: "high", search: "jane" })
        );
        expect(AdminService.getAnalysisById).toHaveBeenCalledWith("a1");
    });

    it("community moderation endpoints delegate to CommunityService", async () => {
        CommunityService.adminGetAllPosts.mockResolvedValue({ docs: [] });
        CommunityService.adminGetPostById.mockResolvedValue({ _id: "p1" });
        CommunityService.deletePost.mockResolvedValue();
        CommunityService.getComments.mockResolvedValue({ docs: [] });
        CommunityService.deleteComment.mockResolvedValue();

        await runController(
            controller.adminGetAllPosts,
            adminReq({ query: { visibility: "private", userSearch: "jane" } }),
            mockResponse()
        );
        await runController(controller.adminGetPostById, adminReq({ params: { id: "p1" } }), mockResponse());
        await runController(controller.adminDeletePost, adminReq({ params: { id: "p1" } }), mockResponse());
        await runController(
            controller.adminGetPostComments,
            adminReq({ params: { id: "p1" }, query: { page: "1" } }),
            mockResponse()
        );
        await runController(controller.adminDeleteComment, adminReq({ params: { id: "c1" } }), mockResponse());

        expect(CommunityService.adminGetAllPosts).toHaveBeenCalledWith(
            expect.objectContaining({ visibility: "private", userSearch: "jane" })
        );
        expect(CommunityService.adminGetPostById).toHaveBeenCalledWith("p1");
        expect(CommunityService.deletePost).toHaveBeenCalledWith("p1");
        expect(CommunityService.getComments).toHaveBeenCalledWith("p1", expect.any(Object));
        expect(CommunityService.deleteComment).toHaveBeenCalledWith("c1");
    });
});
