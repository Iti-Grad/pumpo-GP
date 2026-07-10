import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/ProgressPhoto.model.js", () => ({
    ProgressPhoto: {
        create: vi.fn(),
        paginate: vi.fn(),
        findById: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}));

const { ProgressPhoto } = await import("../../../models/ProgressPhoto.model.js");
const { ProgressService } = await import("../../../services/progress.service.js");

describe("ProgressService", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("createProgressPhoto", () => {
        it("creates and returns the photo", async () => {
            const photo = { _id: "p1" };
            ProgressPhoto.create.mockResolvedValue(photo);
            await expect(ProgressService.createProgressPhoto({ url: "x" })).resolves.toBe(photo);
            expect(ProgressPhoto.create).toHaveBeenCalledWith({ url: "x" });
        });
    });

    describe("getProgressPhotos", () => {
        it("paginates with numeric coercion and date sort", async () => {
            const paged = { docs: [] };
            ProgressPhoto.paginate.mockResolvedValue(paged);

            const result = await ProgressService.getProgressPhotos({ userId: "u1" }, { page: "3", limit: "20" });
            expect(result).toBe(paged);
            expect(ProgressPhoto.paginate).toHaveBeenCalledWith(
                { userId: "u1" },
                expect.objectContaining({ page: 3, limit: 20, sort: { date: -1 }, lean: true })
            );
        });

        it("defaults to page 1 / limit 10", async () => {
            ProgressPhoto.paginate.mockResolvedValue({});
            await ProgressService.getProgressPhotos();
            expect(ProgressPhoto.paginate).toHaveBeenCalledWith({}, expect.objectContaining({ page: 1, limit: 10 }));
        });
    });

    describe("getProgressPhotoById", () => {
        it("returns the photo", async () => {
            const photo = { _id: "p1" };
            ProgressPhoto.findById.mockReturnValue(mockQuery(photo));
            await expect(ProgressService.getProgressPhotoById("p1")).resolves.toEqual(photo);
        });

        it("throws 404 when missing", async () => {
            ProgressPhoto.findById.mockReturnValue(mockQuery(null));
            await expect(ProgressService.getProgressPhotoById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deleteProgressPhoto", () => {
        it("deletes and returns the photo", async () => {
            const photo = { _id: "p1" };
            ProgressPhoto.findByIdAndDelete.mockResolvedValue(photo);
            await expect(ProgressService.deleteProgressPhoto("p1")).resolves.toBe(photo);
        });

        it("throws 404 when missing", async () => {
            ProgressPhoto.findByIdAndDelete.mockResolvedValue(null);
            await expect(ProgressService.deleteProgressPhoto("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
