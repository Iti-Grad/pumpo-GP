import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

const emitMock = vi.fn();
const toMock = vi.fn(() => ({ emit: emitMock }));

vi.mock("../../../models/Notification.model.js", () => ({
    Notification: {
        insertMany: vi.fn(),
        create: vi.fn(),
        find: vi.fn(),
        countDocuments: vi.fn(),
        deleteMany: vi.fn(),
        findOneAndUpdate: vi.fn(),
        updateMany: vi.fn(),
        findOneAndDelete: vi.fn(),
    },
}));
vi.mock("../../../models/User.model.js", () => ({
    User: { findById: vi.fn(), find: vi.fn() },
}));
vi.mock("../../../config/socket.js", () => ({
    getIO: vi.fn(() => ({ to: toMock })),
}));

const { Notification } = await import("../../../models/Notification.model.js");
const { User } = await import("../../../models/User.model.js");
const { NotificationService } = await import("../../../services/notification.service.js");

describe("NotificationService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "log").mockImplementation(() => {});
        vi.spyOn(console, "warn").mockImplementation(() => {});
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    describe("sendNotification", () => {
        it("returns null when there is no recipient", async () => {
            const result = await NotificationService.sendNotification(null, null, "T", "t", "m");
            expect(result).toBeNull();
            expect(Notification.create).not.toHaveBeenCalled();
        });

        it("persists a user notification and emits to the role-based room", async () => {
            const sender = { _id: "s1", username: "sender", profile: { fullName: "Sender", avatar: "a.png" } };
            const recipient = { _id: "r1", role: "Coach" };
            User.findById
                .mockReturnValueOnce(mockQuery(sender))    // sender populate
                .mockResolvedValueOnce(recipient);          // recipient room lookup
            const created = { _id: "n1", createdAt: new Date() };
            Notification.create.mockResolvedValue(created);

            const result = await NotificationService.sendNotification("r1", "s1", "CHECKIN_SUBMITTED", "Title", "Msg", { x: 1 });

            expect(result).toBe(created);
            expect(Notification.create).toHaveBeenCalledWith({
                recipientId: "r1",
                senderId: "s1",
                type: "CHECKIN_SUBMITTED",
                title: "Title",
                message: "Msg",
                metadata: { x: 1 },
            });
            expect(toMock).toHaveBeenCalledWith("coach_r1");
            expect(emitMock).toHaveBeenCalledWith("notification_received", expect.objectContaining({
                _id: "n1",
                senderId: expect.objectContaining({ fullName: "Sender" }),
            }));
        });

        it("fans out admin notifications: one record per admin plus a global broadcast", async () => {
            User.findById.mockReturnValueOnce(mockQuery(null)); // sender populate
            User.find.mockResolvedValue([{ _id: "a1" }, { _id: "a2" }]);
            Notification.insertMany.mockResolvedValue([{ _id: "n1" }, { _id: "n2" }]);

            const result = await NotificationService.sendNotification("admins", "s1", "USER_REGISTERED", "T", "M");

            expect(User.find).toHaveBeenCalledWith({ role: "Admin" });
            expect(Notification.insertMany).toHaveBeenCalledWith([
                expect.objectContaining({ recipientId: "a1" }),
                expect.objectContaining({ recipientId: "a2" }),
            ]);
            expect(toMock).toHaveBeenCalledWith("admin_global");
            expect(result).toEqual({ _id: "n1" });
        });

        it("returns null for admin sends when no admins exist", async () => {
            User.findById.mockReturnValueOnce(mockQuery(null));
            User.find.mockResolvedValue([]);
            const result = await NotificationService.sendNotification("admins", "s1", "T", "t", "m");
            expect(result).toBeNull();
            expect(Notification.insertMany).not.toHaveBeenCalled();
        });

        it("still persists when the socket broadcast fails", async () => {
            // senderId is null, so the only findById call is the recipient room lookup
            User.findById.mockResolvedValueOnce({ _id: "r1", role: "Customer" });
            Notification.create.mockResolvedValue({ _id: "n1" });
            emitMock.mockImplementationOnce(() => { throw new Error("socket down"); });

            const result = await NotificationService.sendNotification("r1", null, "T", "t", "m");
            expect(result).toEqual({ _id: "n1" });
        });

        it("also fans PAYMENT_SUCCESS out to admins", async () => {
            User.findById
                .mockReturnValueOnce(mockQuery(null))          // sender populate (user send)
                .mockResolvedValueOnce({ _id: "r1", role: "Coach" }) // recipient lookup
                .mockReturnValueOnce(mockQuery(null));         // sender populate (admin fan-out)
            Notification.create.mockResolvedValue({ _id: "n1" });
            User.find.mockResolvedValue([{ _id: "a1" }]);
            Notification.insertMany.mockResolvedValue([{ _id: "n2" }]);

            await NotificationService.sendNotification("r1", "s1", "PAYMENT_SUCCESS", "Paid", "msg");
            await new Promise((resolve) => setImmediate(resolve));

            expect(User.find).toHaveBeenCalledWith({ role: "Admin" });
            expect(Notification.insertMany).toHaveBeenCalled();
        });
    });

    describe("notifyCoach", () => {
        it("delegates to sendNotification with the legacy title", async () => {
            const spy = vi.spyOn(NotificationService, "sendNotification").mockResolvedValue({ _id: "n1" });
            await NotificationService.notifyCoach("c1", "u1", "LOG_ADDED", "content");
            expect(spy).toHaveBeenCalledWith("c1", "u1", "LOG_ADDED", "Client Activity Alert", "content");
            spy.mockRestore();
        });
    });

    describe("getNotifications", () => {
        const makeItem = (overrides = {}) => ({
            _id: "n1",
            type: "GENERAL",
            senderId: { _id: "s1", username: "u", profile: { fullName: "Full", avatar: "a" } },
            ...overrides,
        });

        it("returns paginated items with flattened sender info", async () => {
            Notification.find.mockReturnValue(mockQuery([makeItem()]));
            Notification.countDocuments.mockResolvedValue(1);

            const result = await NotificationService.getNotifications("r1", { page: 1, limit: 20 });

            expect(result.docs[0].senderId).toMatchObject({ fullName: "Full", avatar: "a" });
            expect(result.docs[0].senderId.profile).toBeUndefined();
            expect(result.totalDocs).toBe(1);
            expect(result.totalPages).toBe(1);
        });

        it("dedupes CONNECTION_REQUEST notifications per sender and deletes stale ones", async () => {
            const newest = makeItem({ _id: "n1", type: "CONNECTION_REQUEST" });
            const stale = makeItem({ _id: "n2", type: "CONNECTION_REQUEST" });
            Notification.find.mockReturnValue(mockQuery([newest, stale]));
            Notification.countDocuments.mockResolvedValue(2);
            Notification.deleteMany.mockReturnValue({ catch: vi.fn() });

            const result = await NotificationService.getNotifications("r1");

            expect(result.docs).toHaveLength(1);
            expect(result.docs[0]._id).toBe("n1");
            expect(result.totalDocs).toBe(1);
            expect(Notification.deleteMany).toHaveBeenCalledWith({ _id: { $in: ["n2"] } });
        });
    });

    describe("purgeStaleByType", () => {
        it("does nothing when no stale notifications exist", async () => {
            Notification.find.mockReturnValue(mockQuery([]));
            await NotificationService.purgeStaleByType("r1", "s1", "CONNECTION_REQUEST");
            expect(Notification.deleteMany).not.toHaveBeenCalled();
        });

        it("deletes stale notifications and emits removal per item", async () => {
            const stale = [{ _id: { toString: () => "n1" } }, { _id: { toString: () => "n2" } }];
            Notification.find.mockReturnValue(mockQuery(stale));
            Notification.deleteMany.mockResolvedValue({});
            User.findById.mockReturnValue(mockQuery({ role: "Customer" }));

            await NotificationService.purgeStaleByType("r1", "s1", "CONNECTION_REQUEST");

            expect(Notification.deleteMany).toHaveBeenCalled();
            expect(toMock).toHaveBeenCalledWith("customer_r1");
            expect(emitMock).toHaveBeenCalledTimes(2);
            expect(emitMock).toHaveBeenCalledWith("notification_removed", { _id: "n1" });
        });
    });

    describe("markAsRead", () => {
        it("marks the recipient's notification read", async () => {
            const updated = { _id: "n1", isRead: true };
            Notification.findOneAndUpdate.mockResolvedValue(updated);

            await expect(NotificationService.markAsRead("n1", "r1")).resolves.toBe(updated);
            expect(Notification.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: "n1", recipientId: "r1" },
                { $set: { isRead: true } },
                { new: true }
            );
        });

        it("throws 404 when not found or owned by someone else", async () => {
            Notification.findOneAndUpdate.mockResolvedValue(null);
            await expect(NotificationService.markAsRead("n1", "other")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("markAllAsRead", () => {
        it("bulk-updates unread notifications", async () => {
            Notification.updateMany.mockResolvedValue({});
            await expect(NotificationService.markAllAsRead("r1")).resolves.toEqual({ success: true });
            expect(Notification.updateMany).toHaveBeenCalledWith(
                { recipientId: "r1", isRead: false },
                { $set: { isRead: true } }
            );
        });
    });

    describe("updateTypeAndNotify", () => {
        it("returns null when no matching notification exists", async () => {
            Notification.findOneAndUpdate.mockResolvedValue(null);
            const result = await NotificationService.updateTypeAndNotify("r1", "s1", "A", "B");
            expect(result).toBeNull();
            expect(emitMock).not.toHaveBeenCalled();
        });

        it("updates the newest matching notification and emits notification_updated", async () => {
            const updated = { _id: { toString: () => "n1" }, title: "New", message: "Msg" };
            Notification.findOneAndUpdate.mockResolvedValue(updated);
            User.findById.mockReturnValue(mockQuery({ role: "Admin" }));

            const result = await NotificationService.updateTypeAndNotify("r1", "s1", "OLD", "NEW", "New", "Msg");

            expect(result).toBe(updated);
            expect(Notification.findOneAndUpdate).toHaveBeenCalledWith(
                { recipientId: "r1", senderId: "s1", type: "OLD" },
                { $set: { type: "NEW", title: "New", message: "Msg" } },
                { new: true, sort: { createdAt: -1 } }
            );
            expect(toMock).toHaveBeenCalledWith("admin_r1");
            expect(emitMock).toHaveBeenCalledWith("notification_updated", expect.objectContaining({ _id: "n1", type: "NEW" }));
        });
    });

    describe("deleteAndNotify", () => {
        it("returns null when nothing matches", async () => {
            Notification.findOneAndDelete.mockResolvedValue(null);
            await expect(NotificationService.deleteAndNotify("r1", "s1", "T")).resolves.toBeNull();
        });

        it("deletes the oldest match (with extra query) and emits notification_removed", async () => {
            const deleted = { _id: { toString: () => "n1" } };
            Notification.findOneAndDelete.mockResolvedValue(deleted);
            User.findById.mockReturnValue(mockQuery({ role: "Coach" }));

            const result = await NotificationService.deleteAndNotify("r1", "s1", "T", { "metadata.postId": "p1" });

            expect(result).toBe(deleted);
            expect(Notification.findOneAndDelete).toHaveBeenCalledWith(
                { recipientId: "r1", senderId: "s1", type: "T", "metadata.postId": "p1" },
                { sort: { createdAt: 1 } }
            );
            expect(toMock).toHaveBeenCalledWith("coach_r1");
            expect(emitMock).toHaveBeenCalledWith("notification_removed", { _id: "n1" });
        });
    });

    describe("admin deletion helpers", () => {
        it("adminDeleteAllForUser reports the deleted count", async () => {
            Notification.deleteMany.mockResolvedValue({ deletedCount: 7 });
            await expect(NotificationService.adminDeleteAllForUser("u1")).resolves.toEqual({ deletedCount: 7 });
            expect(Notification.deleteMany).toHaveBeenCalledWith({ recipientId: "u1" });
        });

        it("adminDeleteOneForUser deletes a scoped notification", async () => {
            Notification.findOneAndDelete.mockResolvedValue({ _id: "n1" });
            await expect(NotificationService.adminDeleteOneForUser("u1", "n1")).resolves.toEqual({ deletedCount: 1 });
            expect(Notification.findOneAndDelete).toHaveBeenCalledWith({ _id: "n1", recipientId: "u1" });
        });

        it("adminDeleteOneForUser throws 404 when not found", async () => {
            Notification.findOneAndDelete.mockResolvedValue(null);
            await expect(NotificationService.adminDeleteOneForUser("u1", "ghost")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
