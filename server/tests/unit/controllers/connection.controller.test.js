import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/connection.service.js", () => ({
    ConnectionService: {
        sendRequest: vi.fn(),
        acceptRequest: vi.fn(),
        rejectRequest: vi.fn(),
        cancelRequest: vi.fn(),
        removeConnection: vi.fn(),
        getMyConnections: vi.fn(),
        getPendingRequests: vi.fn(),
        getSentRequests: vi.fn(),
    },
}));

const { ConnectionService } = await import("../../../services/connection.service.js");
const controller = await import("../../../controllers/connection.controller.js");

const authedReq = (overrides = {}) => mockRequest({ user: { _id: "me" }, params: { userId: "them" }, ...overrides });

describe("connection.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("sendRequest returns 201 with the new connection", async () => {
        ConnectionService.sendRequest.mockResolvedValue({ _id: "conn1" });
        const res = mockResponse();
        await runController(controller.sendRequest, authedReq(), res);

        expect(ConnectionService.sendRequest).toHaveBeenCalledWith("me", "them");
        expect(res.status).toHaveBeenCalledWith(201);
    });

    it("acceptRequest returns 200", async () => {
        ConnectionService.acceptRequest.mockResolvedValue({ _id: "conn1" });
        const res = mockResponse();
        await runController(controller.acceptRequest, authedReq(), res);

        expect(ConnectionService.acceptRequest).toHaveBeenCalledWith("me", "them");
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("rejectRequest returns 200 with an empty payload", async () => {
        ConnectionService.rejectRequest.mockResolvedValue();
        const res = mockResponse();
        await runController(controller.rejectRequest, authedReq(), res);

        expect(ConnectionService.rejectRequest).toHaveBeenCalledWith("me", "them");
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: {} }));
    });

    it("cancelRequest returns 200", async () => {
        ConnectionService.cancelRequest.mockResolvedValue();
        const res = mockResponse();
        await runController(controller.cancelRequest, authedReq(), res);
        expect(ConnectionService.cancelRequest).toHaveBeenCalledWith("me", "them");
    });

    it("removeConnection returns 200", async () => {
        ConnectionService.removeConnection.mockResolvedValue();
        const res = mockResponse();
        await runController(controller.removeConnection, authedReq(), res);
        expect(ConnectionService.removeConnection).toHaveBeenCalledWith("me", "them");
    });

    it("getMyConnections passes pagination", async () => {
        ConnectionService.getMyConnections.mockResolvedValue({ docs: [] });
        const res = mockResponse();
        await runController(controller.getMyConnections, authedReq({ query: { page: "1", limit: "20" } }), res);
        expect(ConnectionService.getMyConnections).toHaveBeenCalledWith("me", { page: "1", limit: "20" });
    });

    it("getPendingRequests and getSentRequests scope to the current user", async () => {
        ConnectionService.getPendingRequests.mockResolvedValue([]);
        ConnectionService.getSentRequests.mockResolvedValue([]);
        const res1 = mockResponse();
        const res2 = mockResponse();
        await runController(controller.getPendingRequests, authedReq(), res1);
        await runController(controller.getSentRequests, authedReq(), res2);
        expect(ConnectionService.getPendingRequests).toHaveBeenCalledWith("me");
        expect(ConnectionService.getSentRequests).toHaveBeenCalledWith("me");
    });

    it("forwards service errors (e.g. 409 duplicate request) to next()", async () => {
        const { ApiError } = await import("../../../utils/ApiError.js");
        ConnectionService.sendRequest.mockRejectedValue(new ApiError(409, "already exists"));
        const res = mockResponse();
        const next = await runController(controller.sendRequest, authedReq(), res);
        expectApiError(next, 409);
    });
});
