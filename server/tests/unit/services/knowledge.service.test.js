import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/RAG.model.js", () => ({
    KnowledgeBase: {
        create: vi.fn(),
        find: vi.fn(),
        findById: vi.fn(),
        findOneAndUpdate: vi.fn(),
        findOneAndDelete: vi.fn(),
    },
}));
vi.mock("../../../services/storage.service.js", () => ({
    StorageService: { uploadFile: vi.fn(), deleteFile: vi.fn() },
}));

const { KnowledgeBase } = await import("../../../models/RAG.model.js");
const { StorageService } = await import("../../../services/storage.service.js");
const { KnowledgeService } = await import("../../../services/knowledge.service.js");

describe("KnowledgeService", () => {
    beforeEach(() => vi.clearAllMocks());

    it("uploadFileToSupabase delegates to StorageService with the pdf-library bucket and PDF-only mime list", async () => {
        StorageService.uploadFile.mockResolvedValue("https://cdn/x.pdf");
        const file = { originalname: "x.pdf" };

        const url = await KnowledgeService.uploadFileToSupabase(file);

        expect(url).toBe("https://cdn/x.pdf");
        expect(StorageService.uploadFile).toHaveBeenCalledWith("pdf-library", file, ["application/pdf"]);
    });

    it("deleteFileFromSupabase delegates to StorageService", async () => {
        StorageService.deleteFile.mockResolvedValue();
        await KnowledgeService.deleteFileFromSupabase("https://cdn/x.pdf");
        expect(StorageService.deleteFile).toHaveBeenCalledWith("pdf-library", "https://cdn/x.pdf");
    });

    it("addKnowledge creates the item", async () => {
        const item = { _id: "k1" };
        KnowledgeBase.create.mockResolvedValue(item);
        await expect(KnowledgeService.addKnowledge({ title: "t" })).resolves.toBe(item);
        expect(KnowledgeBase.create).toHaveBeenCalledWith({ title: "t" });
    });

    it("getKnowledgeItems finds by filter sorted by newest", async () => {
        const items = [{ _id: "k1" }];
        const query = mockQuery(items);
        KnowledgeBase.find.mockReturnValue(query);

        await expect(KnowledgeService.getKnowledgeItems({ coachId: "c1" })).resolves.toEqual(items);
        expect(KnowledgeBase.find).toHaveBeenCalledWith({ coachId: "c1" });
        expect(query.sort).toHaveBeenCalledWith("-createdAt");
    });

    describe("getKnowledgeById", () => {
        it("returns the item", async () => {
            KnowledgeBase.findById.mockReturnValue(mockQuery({ _id: "k1" }));
            await expect(KnowledgeService.getKnowledgeById("k1")).resolves.toEqual({ _id: "k1" });
        });

        it("throws 404 when missing", async () => {
            KnowledgeBase.findById.mockReturnValue(mockQuery(null));
            await expect(KnowledgeService.getKnowledgeById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updateKnowledge", () => {
        it("updates scoped to the owning coach", async () => {
            const updated = { _id: "k1" };
            KnowledgeBase.findOneAndUpdate.mockResolvedValue(updated);

            await expect(KnowledgeService.updateKnowledge("k1", "c1", { title: "new" })).resolves.toBe(updated);
            expect(KnowledgeBase.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: "k1", coachId: "c1" },
                { $set: { title: "new" } },
                { new: true, runValidators: true }
            );
        });

        it("throws 404 when not found or not owned by the coach", async () => {
            KnowledgeBase.findOneAndUpdate.mockResolvedValue(null);
            await expect(KnowledgeService.updateKnowledge("k1", "other", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deleteKnowledge", () => {
        it("deletes scoped to the coach and removes the stored file", async () => {
            const item = { _id: "k1", fileUrl: "https://cdn/pdf-library/x.pdf" };
            KnowledgeBase.findOneAndDelete.mockResolvedValue(item);
            StorageService.deleteFile.mockResolvedValue();

            await expect(KnowledgeService.deleteKnowledge("k1", "c1")).resolves.toBe(item);
            expect(KnowledgeBase.findOneAndDelete).toHaveBeenCalledWith({ _id: "k1", coachId: "c1" });
            expect(StorageService.deleteFile).toHaveBeenCalledWith("pdf-library", item.fileUrl);
        });

        it("throws 404 and skips file cleanup when missing", async () => {
            KnowledgeBase.findOneAndDelete.mockResolvedValue(null);
            await expect(KnowledgeService.deleteKnowledge("k1", "c1")).rejects.toMatchObject({ statusCode: 404 });
            expect(StorageService.deleteFile).not.toHaveBeenCalled();
        });
    });
});
