import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/Connection.model.js", () => ({
    Connection: {
        findOne: vi.fn(),
        create: vi.fn(),
        findOneAndUpdate: vi.fn(),
        findOneAndDelete: vi.fn(),
        paginate: vi.fn(),
        find: vi.fn(),
    },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn() },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: {
        sendNotification: vi.fn(async () => ({})),
        purgeStaleByType: vi.fn(async () => ({})),
        updateTypeAndNotify: vi.fn(async () => ({})),
        deleteAndNotify: vi.fn(async () => ({})),
    },
}));

const { Connection } = await import("../../../models/Connection.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { ConnectionService } = await import("../../../services/connection.service.js");

const flushAsync = () => new Promise((resolve) => setImmediate(resolve));

describe("ConnectionService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    describe("sendRequest", () => {
        it("rejects self-connections with 400", async () => {
            await expect(ConnectionService.sendRequest("u1", "u1")).rejects.toMatchObject({ statusCode: 400 });
            expect(Connection.findOne).not.toHaveBeenCalled();
        });

        it("throws 409 when already connected", async () => {
            Connection.findOne.mockResolvedValue({ status: "accepted" });
            await expect(ConnectionService.sendRequest("u1", "u2")).rejects.toMatchObject({
                statusCode: 409,
                message: expect.stringContaining("already connected"),
            });
        });

        it("throws 409 when a pending request exists in either direction", async () => {
            Connection.findOne.mockResolvedValue({ status: "pending" });
            await expect(ConnectionService.sendRequest("u1", "u2")).rejects.toMatchObject({ statusCode: 409 });
            expect(Connection.findOne).toHaveBeenCalledWith({
                $or: [
                    { requesterId: "u1", receiverId: "u2" },
                    { requesterId: "u2", receiverId: "u1" },
                ],
            });
        });

        it("creates the connection, purges stale notifications, and notifies the receiver", async () => {
            Connection.findOne.mockResolvedValue(null);
            const doc = { toObject: () => ({ _id: "conn1", status: "pending" }) };
            Connection.create.mockResolvedValue(doc);
            Profile.findOne.mockReturnValue(mockQuery({ fullName: "Jane" }));

            const result = await ConnectionService.sendRequest("u1", "u2");
            await flushAsync();

            expect(result).toEqual({ _id: "conn1", status: "pending" });
            expect(Connection.create).toHaveBeenCalledWith({ requesterId: "u1", receiverId: "u2" });
            expect(NotificationService.purgeStaleByType).toHaveBeenCalledWith("u2", "u1", "CONNECTION_REQUEST");
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "u2", "u1", "CONNECTION_REQUEST",
                "Connection Request",
                expect.stringContaining("Jane"),
                { requesterId: "u1" }
            );
        });
    });

    describe("acceptRequest", () => {
        it("throws 404 when there is no pending request", async () => {
            Connection.findOneAndUpdate.mockReturnValue(mockQuery(null));
            await expect(ConnectionService.acceptRequest("u2", "u1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("accepts the request and fires both notifications", async () => {
            const accepted = { _id: "conn1", status: "accepted" };
            Connection.findOneAndUpdate.mockReturnValue(mockQuery(accepted));
            Profile.findOne.mockReturnValue(mockQuery({ fullName: "Someone Nice" }));

            const result = await ConnectionService.acceptRequest("u2", "u1");
            await flushAsync();

            expect(result).toEqual(accepted);
            expect(Connection.findOneAndUpdate).toHaveBeenCalledWith(
                { requesterId: "u1", receiverId: "u2", status: "pending" },
                { $set: { status: "accepted" } },
                { new: true }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "u1", "u2", "CONNECTION_ACCEPTED",
                expect.any(String), expect.any(String), { acceptorId: "u2" }
            );
            expect(NotificationService.updateTypeAndNotify).toHaveBeenCalledWith(
                "u2", "u1", "CONNECTION_REQUEST", "CONNECTION_ACCEPTED",
                expect.any(String), expect.any(String)
            );
        });
    });

    describe("rejectRequest", () => {
        it("deletes the pending request and its notification", async () => {
            Connection.findOneAndDelete.mockReturnValue(mockQuery({ _id: "conn1" }));

            await ConnectionService.rejectRequest("u2", "u1");

            expect(Connection.findOneAndDelete).toHaveBeenCalledWith({
                requesterId: "u1", receiverId: "u2", status: "pending",
            });
            expect(NotificationService.deleteAndNotify).toHaveBeenCalledWith("u2", "u1", "CONNECTION_REQUEST");
        });

        it("throws 404 when there is no pending request", async () => {
            Connection.findOneAndDelete.mockReturnValue(mockQuery(null));
            await expect(ConnectionService.rejectRequest("u2", "u1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("survives notification cleanup failures", async () => {
            Connection.findOneAndDelete.mockReturnValue(mockQuery({ _id: "conn1" }));
            NotificationService.deleteAndNotify.mockRejectedValue(new Error("socket down"));
            await expect(ConnectionService.rejectRequest("u2", "u1")).resolves.toBeUndefined();
        });
    });

    describe("cancelRequest", () => {
        it("deletes the sender's pending request and the receiver's notification", async () => {
            Connection.findOneAndDelete.mockReturnValue(mockQuery({ _id: "conn1" }));

            await ConnectionService.cancelRequest("u1", "u2");

            expect(Connection.findOneAndDelete).toHaveBeenCalledWith({
                requesterId: "u1", receiverId: "u2", status: "pending",
            });
            expect(NotificationService.deleteAndNotify).toHaveBeenCalledWith("u2", "u1", "CONNECTION_REQUEST");
        });

        it("throws 404 when there is no pending request", async () => {
            Connection.findOneAndDelete.mockReturnValue(mockQuery(null));
            await expect(ConnectionService.cancelRequest("u1", "u2")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("removeConnection", () => {
        it("removes an accepted connection in either direction", async () => {
            Connection.findOneAndDelete.mockReturnValue(mockQuery({ _id: "conn1" }));

            await ConnectionService.removeConnection("u1", "u2");

            expect(Connection.findOneAndDelete).toHaveBeenCalledWith({
                $or: [
                    { requesterId: "u1", receiverId: "u2" },
                    { requesterId: "u2", receiverId: "u1" },
                ],
                status: "accepted",
            });
        });

        it("throws 404 when no accepted connection exists", async () => {
            Connection.findOneAndDelete.mockReturnValue(mockQuery(null));
            await expect(ConnectionService.removeConnection("u1", "u2")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("getMyConnections", () => {
        it("paginates accepted connections and enriches with the other user's profile", async () => {
            Connection.paginate.mockResolvedValue({
                docs: [{
                    _id: "conn1",
                    status: "accepted",
                    requesterId: "u1",
                    receiverId: "u2",
                    createdAt: "2026-01-01",
                }],
                totalDocs: 1,
            });
            Profile.findOne.mockReturnValue(mockQuery({ fullName: "Other", avatar: "o.png" }));

            const result = await ConnectionService.getMyConnections("u1", { page: 1, limit: 20 });

            expect(Connection.paginate).toHaveBeenCalledWith(
                { $or: [{ requesterId: "u1" }, { receiverId: "u1" }], status: "accepted" },
                expect.objectContaining({ page: 1, limit: 20 })
            );
            expect(result.docs[0].user).toEqual({ _id: "u2", fullName: "Other", avatar: "o.png" });
        });
    });

    describe("getPendingRequests", () => {
        it("returns incoming pending requests with requester profiles", async () => {
            Connection.find.mockReturnValue(mockQuery([
                { _id: "conn1", status: "pending", requesterId: "u9", createdAt: "2026-01-01" },
            ]));
            Profile.findOne.mockReturnValue(mockQuery({ fullName: "Req", avatar: null }));

            const result = await ConnectionService.getPendingRequests("u1");

            expect(Connection.find).toHaveBeenCalledWith({ receiverId: "u1", status: "pending" });
            expect(result[0].requester).toEqual({ _id: "u9", fullName: "Req", avatar: null });
        });
    });

    describe("getSentRequests", () => {
        it("returns outgoing pending requests with receiver profiles", async () => {
            Connection.find.mockReturnValue(mockQuery([
                { _id: "conn1", status: "pending", receiverId: "u5", createdAt: "2026-01-01" },
            ]));
            Profile.findOne.mockReturnValue(mockQuery(null));

            const result = await ConnectionService.getSentRequests("u1");

            expect(Connection.find).toHaveBeenCalledWith({ requesterId: "u1", status: "pending" });
            expect(result[0].receiver).toEqual({ _id: "u5", fullName: null, avatar: null });
        });
    });

    describe("getConnectionIds", () => {
        it("maps each accepted connection to the other party's id", async () => {
            Connection.find.mockReturnValue(mockQuery([
                { requesterId: "u1", receiverId: "u2" },
                { requesterId: "u3", receiverId: "u1" },
            ]));

            const ids = await ConnectionService.getConnectionIds("u1");
            expect(ids).toEqual(["u2", "u3"]);
        });
    });
});
