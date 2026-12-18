import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/knowledge.service.js", () => ({
    KnowledgeService: {
        uploadFileToSupabase: vi.fn(),
        deleteFileFromSupabase: vi.fn(),
        addKnowledge: vi.fn(),
        getKnowledgeItems: vi.fn(),
        getKnowledgeById: vi.fn(),
        updateKnowledge: vi.fn(),
        deleteKnowledge: vi.fn(),
    },
}));

const { KnowledgeService } = await import("../../../services/knowledge.service.js");
const controller = await import("../../../controllers/knowledge.controller.js");

describe("knowledge.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("addKnowledge", () => {
        it("rejects requests without a file", async () => {
            const req = mockRequest({ user: { _id: "c1" }, body: { title: "t" } });
            const res = mockResponse();
            const next = await runController(controller.addKnowledge, req, res);
            expectApiError(next, 400);
            expect(KnowledgeService.uploadFileToSupabase).not.toHaveBeenCalled();
        });

        it("uploads the file, then saves the item with its URL", async () => {
            KnowledgeService.uploadFileToSupabase.mockResolvedValue("https://cdn/x.pdf");
            KnowledgeService.addKnowledge.mockResolvedValue({ _id: "k1" });
            const file = { originalname: "x.pdf" };
            const req = mockRequest({ user: { _id: "c1" }, body: { title: "Guide", category: "nutrition" }, file });
            const res = mockResponse();
            await runController(controller.addKnowledge, req, res);

            expect(KnowledgeService.uploadFileToSupabase).toHaveBeenCalledWith(file);
            expect(KnowledgeService.addKnowledge).toHaveBeenCalledWith({
                coachId: "c1", title: "Guide", fileUrl: "https://cdn/x.pdf", category: "nutrition",
            });
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("rolls back the uploaded file when the DB save fails", async () => {
            KnowledgeService.uploadFileToSupabase.mockResolvedValue("https://cdn/x.pdf");
            KnowledgeService.addKnowledge.mockRejectedValue(new Error("db down"));
            KnowledgeService.deleteFileFromSupabase.mockResolvedValue();
            const req = mockRequest({ user: { _id: "c1" }, body: {}, file: {} });
            const res = mockResponse();
            const next = await runController(controller.addKnowledge, req, res);

            expect(KnowledgeService.deleteFileFromSupabase).toHaveBeenCalledWith("https://cdn/x.pdf");
            expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: "db down" }));
        });
    });

    describe("getKnowledgeItems", () => {
        it("returns an empty list for customers without a coach", async () => {
            const req = mockRequest({ user: { _id: "u1", role: "Customer", profile: {} }, query: {} });
            const res = mockResponse();
            await runController(controller.getKnowledgeItems, req, res);

            expect(KnowledgeService.getKnowledgeItems).not.toHaveBeenCalled();
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: [] }));
        });

        it("scopes customers to their coach's items with category filter", async () => {
            KnowledgeService.getKnowledgeItems.mockResolvedValue([]);
            const req = mockRequest({
                user: { _id: "u1", role: "Customer", profile: { coachId: "coach1" } },
                query: { category: "training" },
            });
            const res = mockResponse();
            await runController(controller.getKnowledgeItems, req, res);

            expect(KnowledgeService.getKnowledgeItems).toHaveBeenCalledWith({
                coachId: "coach1", category: "training",
            });
        });

        it("scopes coaches to their own items", async () => {
            KnowledgeService.getKnowledgeItems.mockResolvedValue([]);
            const req = mockRequest({ user: { _id: "c1", role: "Coach" }, query: {} });
            const res = mockResponse();
            await runController(controller.getKnowledgeItems, req, res);
            expect(KnowledgeService.getKnowledgeItems).toHaveBeenCalledWith({ coachId: "c1" });
        });

        it("gives admins an unscoped view", async () => {
            KnowledgeService.getKnowledgeItems.mockResolvedValue([]);
            const req = mockRequest({ user: { _id: "a1", role: "Admin" }, query: {} });
            const res = mockResponse();
            await runController(controller.getKnowledgeItems, req, res);
            expect(KnowledgeService.getKnowledgeItems).toHaveBeenCalledWith({});
        });
    });

    describe("getKnowledgeById", () => {
        const item = { _id: "k1", coachId: "coach1" };

        it("denies customers whose coach does not own the item", async () => {
            KnowledgeService.getKnowledgeById.mockResolvedValue(item);
            const req = mockRequest({
                user: { _id: "u1", role: "Customer", profile: { coachId: "other" } },
                params: { id: "k1" },
            });
            const res = mockResponse();
            const next = await runController(controller.getKnowledgeById, req, res);
            expectApiError(next, 403);
        });

        it("denies other coaches", async () => {
            KnowledgeService.getKnowledgeById.mockResolvedValue(item);
            const req = mockRequest({ user: { _id: "other", role: "Coach" }, params: { id: "k1" } });
            const res = mockResponse();
            const next = await runController(controller.getKnowledgeById, req, res);
            expectApiError(next, 403);
        });

        it("returns the item to the owning coach", async () => {
            KnowledgeService.getKnowledgeById.mockResolvedValue(item);
            const req = mockRequest({ user: { _id: "coach1", role: "Coach" }, params: { id: "k1" } });
            const res = mockResponse();
            await runController(controller.getKnowledgeById, req, res);
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: item }));
        });

        it("returns the item to a customer of the owning coach", async () => {
            KnowledgeService.getKnowledgeById.mockResolvedValue(item);
            const req = mockRequest({
                user: { _id: "u1", role: "Customer", profile: { coachId: "coach1" } },
                params: { id: "k1" },
            });
            const res = mockResponse();
            const next = await runController(controller.getKnowledgeById, req, res);
            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
        });
    });

    it("updateKnowledge updates metadata scoped to the coach", async () => {
        KnowledgeService.updateKnowledge.mockResolvedValue({ _id: "k1" });
        const req = mockRequest({
            user: { _id: "c1" },
            params: { id: "k1" },
            body: { title: "New", category: "recovery" },
        });
        const res = mockResponse();
        await runController(controller.updateKnowledge, req, res);

        expect(KnowledgeService.updateKnowledge).toHaveBeenCalledWith("k1", "c1", {
            title: "New", category: "recovery",
        });
    });

    it("deleteKnowledge deletes scoped to the coach", async () => {
        KnowledgeService.deleteKnowledge.mockResolvedValue({});
        const req = mockRequest({ user: { _id: "c1" }, params: { id: "k1" } });
        const res = mockResponse();
        await runController(controller.deleteKnowledge, req, res);
        expect(KnowledgeService.deleteKnowledge).toHaveBeenCalledWith("k1", "c1");
    });
});
