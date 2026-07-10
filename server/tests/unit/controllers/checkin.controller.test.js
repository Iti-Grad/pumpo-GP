import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/checkin.service.js", () => ({
    CheckInService: {
        submitCheckin: vi.fn(),
        getCheckins: vi.fn(),
        getCheckinById: vi.fn(),
        updateCheckin: vi.fn(),
        deleteCheckin: vi.fn(),
    },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: { sendNotification: vi.fn(async () => ({})) },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn() },
}));

const { CheckInService } = await import("../../../services/checkin.service.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { Profile } = await import("../../../models/Profile.model.js");
const controller = await import("../../../controllers/checkin.controller.js");

describe("checkin.controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("submitCheckin", () => {
        it("returns 201 and notifies the coach when one is assigned", async () => {
            const checkin = { _id: "chk1", coachId: "coach1" };
            CheckInService.submitCheckin.mockResolvedValue(checkin);
            Profile.findOne.mockResolvedValue({ fullName: "Jane Doe" });
            NotificationService.sendNotification.mockResolvedValue({});

            const req = mockRequest({
                user: { _id: "u1", role: "Customer", username: "jane" },
                body: { weight: 80 },
            });
            const res = mockResponse();
            await runController(controller.submitCheckin, req, res);

            expect(CheckInService.submitCheckin).toHaveBeenCalledWith("u1", { weight: 80 });
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "coach1", "u1", "CHECKIN_SUBMITTED",
                expect.any(String), expect.stringContaining("Jane Doe"),
                { checkInId: "chk1" }
            );
            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ statusCode: 201, data: checkin, success: true })
            );
        });

        it("skips notification when no coach is assigned", async () => {
            CheckInService.submitCheckin.mockResolvedValue({ _id: "chk1", coachId: null });

            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, body: {} });
            const res = mockResponse();
            await runController(controller.submitCheckin, req, res);

            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("rejects non-customers with 403", async () => {
            const req = mockRequest({ user: { _id: "c1", role: "Coach" }, body: {} });
            const res = mockResponse();
            const next = await runController(controller.submitCheckin, req, res);

            expectApiError(next, 403);
            expect(CheckInService.submitCheckin).not.toHaveBeenCalled();
        });

        it("still succeeds when the notification fails", async () => {
            CheckInService.submitCheckin.mockResolvedValue({ _id: "chk1", coachId: "coach1" });
            Profile.findOne.mockResolvedValue(null);
            NotificationService.sendNotification.mockRejectedValue(new Error("smtp down"));

            const req = mockRequest({ user: { _id: "u1", role: "Customer", username: "jane" }, body: {} });
            const res = mockResponse();
            const next = await runController(controller.submitCheckin, req, res);

            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    describe("getCheckins", () => {
        it("scopes the filter to the customer's own check-ins", async () => {
            CheckInService.getCheckins.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, query: { page: "1", limit: "10" } });
            const res = mockResponse();
            await runController(controller.getCheckins, req, res);

            expect(CheckInService.getCheckins).toHaveBeenCalledWith(
                { userId: "u1" },
                { page: "1", limit: "10" }
            );
            expect(res.status).toHaveBeenCalledWith(200);
        });

        it("scopes coach queries to their clients, optionally by userId", async () => {
            CheckInService.getCheckins.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "c1", role: "Coach" }, query: { userId: "u9" } });
            const res = mockResponse();
            await runController(controller.getCheckins, req, res);

            expect(CheckInService.getCheckins).toHaveBeenCalledWith(
                { coachId: "c1", userId: "u9" },
                expect.any(Object)
            );
        });

        it("lets admins filter by any userId", async () => {
            CheckInService.getCheckins.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "a1", role: "Admin" }, query: { userId: "u9" } });
            const res = mockResponse();
            await runController(controller.getCheckins, req, res);

            expect(CheckInService.getCheckins).toHaveBeenCalledWith({ userId: "u9" }, expect.any(Object));
        });
    });

    describe("getCheckinById", () => {
        it("returns 200 with the check-in", async () => {
            const checkin = { _id: "chk1" };
            CheckInService.getCheckinById.mockResolvedValue(checkin);
            const req = mockRequest({ params: { id: "chk1" } });
            const res = mockResponse();
            await runController(controller.getCheckinById, req, res);

            expect(CheckInService.getCheckinById).toHaveBeenCalledWith("chk1");
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: checkin }));
        });

        it("forwards service errors to next()", async () => {
            const { ApiError } = await import("../../../utils/ApiError.js");
            CheckInService.getCheckinById.mockRejectedValue(new ApiError(404, "Check-in not found"));
            const req = mockRequest({ params: { id: "nope" } });
            const res = mockResponse();
            const next = await runController(controller.getCheckinById, req, res);

            expectApiError(next, 404, "not found");
            expect(res.json).not.toHaveBeenCalled();
        });
    });

    describe("updateCheckin", () => {
        it("returns 200 with the updated check-in", async () => {
            const updated = { _id: "chk1", weight: 82 };
            CheckInService.updateCheckin.mockResolvedValue(updated);
            const req = mockRequest({ params: { id: "chk1" }, body: { weight: 82 } });
            const res = mockResponse();
            await runController(controller.updateCheckin, req, res);

            expect(CheckInService.updateCheckin).toHaveBeenCalledWith("chk1", { weight: 82 });
            expect(res.status).toHaveBeenCalledWith(200);
        });
    });

    describe("deleteCheckin", () => {
        it("returns 200 after deletion", async () => {
            CheckInService.deleteCheckin.mockResolvedValue({});
            const req = mockRequest({ params: { id: "chk1" } });
            const res = mockResponse();
            await runController(controller.deleteCheckin, req, res);

            expect(CheckInService.deleteCheckin).toHaveBeenCalledWith("chk1");
            expect(res.status).toHaveBeenCalledWith(200);
        });
    });
});
