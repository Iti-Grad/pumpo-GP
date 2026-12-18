import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController } from "../../helpers/mockExpress.js";

vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: {
        getNotifications: vi.fn(),
        markAsRead: vi.fn(),
        markAllAsRead: vi.fn(),
        adminDeleteAllForUser: vi.fn(),
        adminDeleteOneForUser: vi.fn(),
        sendNotification: vi.fn(),
    },
}));

const { NotificationService } = await import("../../../services/notification.service.js");
const controller = await import("../../../controllers/notification.controller.js");

describe("notification.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("getNotifications fetches the current user's notifications with pagination", async () => {
        NotificationService.getNotifications.mockResolvedValue({ docs: [] });
        const req = mockRequest({ user: { _id: "u1" }, query: { page: "2", limit: "5" } });
        const res = mockResponse();
        await runController(controller.getNotifications, req, res);

        expect(NotificationService.getNotifications).toHaveBeenCalledWith("u1", { page: "2", limit: "5" });
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("markNotificationAsRead scopes to the current user", async () => {
        NotificationService.markAsRead.mockResolvedValue({ _id: "n1", isRead: true });
        const req = mockRequest({ user: { _id: "u1" }, params: { id: "n1" } });
        const res = mockResponse();
        await runController(controller.markNotificationAsRead, req, res);

        expect(NotificationService.markAsRead).toHaveBeenCalledWith("n1", "u1");
    });

    it("markAllNotificationsAsRead affects only the current user", async () => {
        NotificationService.markAllAsRead.mockResolvedValue({ success: true });
        const req = mockRequest({ user: { _id: "u1" } });
        const res = mockResponse();
        await runController(controller.markAllNotificationsAsRead, req, res);

        expect(NotificationService.markAllAsRead).toHaveBeenCalledWith("u1");
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: { success: true } }));
    });

    it("adminDeleteAllForUser deletes by route param", async () => {
        NotificationService.adminDeleteAllForUser.mockResolvedValue({ deletedCount: 3 });
        const req = mockRequest({ params: { userId: "u9" } });
        const res = mockResponse();
        await runController(controller.adminDeleteAllForUser, req, res);

        expect(NotificationService.adminDeleteAllForUser).toHaveBeenCalledWith("u9");
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: { deletedCount: 3 } }));
    });

    it("adminDeleteOneForUser deletes the scoped notification", async () => {
        NotificationService.adminDeleteOneForUser.mockResolvedValue({ deletedCount: 1 });
        const req = mockRequest({ params: { userId: "u9", notificationId: "n1" } });
        const res = mockResponse();
        await runController(controller.adminDeleteOneForUser, req, res);

        expect(NotificationService.adminDeleteOneForUser).toHaveBeenCalledWith("u9", "n1");
    });
});
