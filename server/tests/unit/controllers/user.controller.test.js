import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/user.service.js", () => ({
    UserService: {
        getCoaches: vi.fn(),
        getCoachById: vi.fn(),
        updateProfile: vi.fn(),
        updateAddress: vi.fn(),
        uploadAvatar: vi.fn(),
    },
}));

const { UserService } = await import("../../../services/user.service.js");
const controller = await import("../../../controllers/user.controller.js");

describe("user.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("getCoaches passes pagination and search through", async () => {
        UserService.getCoaches.mockResolvedValue({ docs: [] });
        const req = mockRequest({ query: { page: "2", limit: "12", search: "jane" } });
        const res = mockResponse();
        await runController(controller.getCoaches, req, res);

        expect(UserService.getCoaches).toHaveBeenCalledWith({ page: "2", limit: "12", search: "jane" });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it("getCoachById fetches by route param", async () => {
        UserService.getCoachById.mockResolvedValue({ _id: "c1" });
        const req = mockRequest({ params: { id: "c1" } });
        const res = mockResponse();
        await runController(controller.getCoachById, req, res);

        expect(UserService.getCoachById).toHaveBeenCalledWith("c1");
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: { _id: "c1" } }));
    });

    it("getProfile echoes the authenticated user", async () => {
        const user = { _id: "u1", username: "jane" };
        const req = mockRequest({ user });
        const res = mockResponse();
        await runController(controller.getProfile, req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: user }));
    });

    it("updateProfile updates the current user's profile", async () => {
        UserService.updateProfile.mockResolvedValue({ _id: "u1" });
        const req = mockRequest({ user: { _id: "u1" }, body: { fullName: "Jane" } });
        const res = mockResponse();
        await runController(controller.updateProfile, req, res);

        expect(UserService.updateProfile).toHaveBeenCalledWith("u1", { fullName: "Jane" });
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("updateAddress updates the current user's addresses", async () => {
        UserService.updateAddress.mockResolvedValue([{ city: "Cairo" }]);
        const req = mockRequest({ user: { _id: "u1" }, body: { city: "Cairo" } });
        const res = mockResponse();
        await runController(controller.updateAddress, req, res);

        expect(UserService.updateAddress).toHaveBeenCalledWith("u1", { city: "Cairo" });
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: [{ city: "Cairo" }] }));
    });

    describe("uploadAvatar", () => {
        it("rejects with 400 when no file is attached", async () => {
            const req = mockRequest({ user: { _id: "u1" } });
            const res = mockResponse();
            const next = await runController(controller.uploadAvatar, req, res);

            expectApiError(next, 400);
            expect(UserService.uploadAvatar).not.toHaveBeenCalled();
        });

        it("uploads the multer file for the current user", async () => {
            UserService.uploadAvatar.mockResolvedValue({ _id: "u1" });
            const file = { originalname: "a.png" };
            const req = mockRequest({ user: { _id: "u1" }, file });
            const res = mockResponse();
            await runController(controller.uploadAvatar, req, res);

            expect(UserService.uploadAvatar).toHaveBeenCalledWith("u1", file);
            expect(res.status).toHaveBeenCalledWith(200);
        });
    });
});
