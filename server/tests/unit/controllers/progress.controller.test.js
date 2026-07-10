import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/progress.service.js", () => ({
    ProgressService: {
        createProgressPhoto: vi.fn(),
        getProgressPhotos: vi.fn(),
        getProgressPhotoById: vi.fn(),
        deleteProgressPhoto: vi.fn(),
    },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn() },
}));

const { ProgressService } = await import("../../../services/progress.service.js");
const { Profile } = await import("../../../models/Profile.model.js");
const controller = await import("../../../controllers/progress.controller.js");

describe("progress.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("createProgressPhoto", () => {
        it("rejects non-customers with 403", async () => {
            const req = mockRequest({ user: { _id: "c1", role: "Coach" } });
            const res = mockResponse();
            const next = await runController(controller.createProgressPhoto, req, res);

            expectApiError(next, 403);
            expect(ProgressService.createProgressPhoto).not.toHaveBeenCalled();
        });

        it("creates the photo with the profile's coachId", async () => {
            Profile.findOne.mockResolvedValue({ coachId: "coach1" });
            ProgressService.createProgressPhoto.mockResolvedValue({ _id: "p1" });
            const req = mockRequest({
                user: { _id: "u1", role: "Customer" },
                body: { url: "x.png", date: "2026-07-01" },
            });
            const res = mockResponse();
            await runController(controller.createProgressPhoto, req, res);

            expect(ProgressService.createProgressPhoto).toHaveBeenCalledWith({
                userId: "u1", coachId: "coach1", url: "x.png", date: "2026-07-01",
            });
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("uses null coachId without a profile", async () => {
            Profile.findOne.mockResolvedValue(null);
            ProgressService.createProgressPhoto.mockResolvedValue({});
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, body: {} });
            const res = mockResponse();
            await runController(controller.createProgressPhoto, req, res);

            expect(ProgressService.createProgressPhoto).toHaveBeenCalledWith(
                expect.objectContaining({ coachId: null })
            );
        });
    });

    describe("getProgressPhotos", () => {
        it("scopes customers to their own photos", async () => {
            ProgressService.getProgressPhotos.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, query: {} });
            const res = mockResponse();
            await runController(controller.getProgressPhotos, req, res);

            expect(ProgressService.getProgressPhotos).toHaveBeenCalledWith(
                { userId: "u1" },
                expect.any(Object)
            );
        });

        it("scopes coaches to their clients with optional userId", async () => {
            ProgressService.getProgressPhotos.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "c1", role: "Coach" }, query: { userId: "u9" } });
            const res = mockResponse();
            await runController(controller.getProgressPhotos, req, res);

            expect(ProgressService.getProgressPhotos).toHaveBeenCalledWith(
                { coachId: "c1", userId: "u9" },
                expect.any(Object)
            );
        });

        it("lets admins query any user", async () => {
            ProgressService.getProgressPhotos.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "a1", role: "Admin" }, query: { userId: "u9" } });
            const res = mockResponse();
            await runController(controller.getProgressPhotos, req, res);

            expect(ProgressService.getProgressPhotos).toHaveBeenCalledWith({ userId: "u9" }, expect.any(Object));
        });
    });

    it("getProgressPhotoById returns the photo", async () => {
        ProgressService.getProgressPhotoById.mockResolvedValue({ _id: "p1" });
        const req = mockRequest({ params: { id: "p1" } });
        const res = mockResponse();
        await runController(controller.getProgressPhotoById, req, res);

        expect(ProgressService.getProgressPhotoById).toHaveBeenCalledWith("p1");
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("deleteProgressPhoto deletes and returns 200", async () => {
        ProgressService.deleteProgressPhoto.mockResolvedValue({});
        const req = mockRequest({ params: { id: "p1" } });
        const res = mockResponse();
        await runController(controller.deleteProgressPhoto, req, res);

        expect(ProgressService.deleteProgressPhoto).toHaveBeenCalledWith("p1");
        expect(res.status).toHaveBeenCalledWith(200);
    });
});
