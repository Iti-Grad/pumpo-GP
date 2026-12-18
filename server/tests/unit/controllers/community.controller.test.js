import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/community.service.js", () => ({
    CommunityService: {
        getPosts: vi.fn(),
        getPostById: vi.fn(),
        createPost: vi.fn(),
        updatePost: vi.fn(),
        deletePost: vi.fn(),
        toggleLike: vi.fn(),
        getComments: vi.fn(),
        addComment: vi.fn(),
        deleteComment: vi.fn(),
    },
}));

const { CommunityService } = await import("../../../services/community.service.js");
const controller = await import("../../../controllers/community.controller.js");

const authedReq = (overrides = {}) =>
    mockRequest({ user: { _id: "u1", role: "Customer" }, ...overrides });

describe("community.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("getPosts passes the requesting user identity and pagination", async () => {
        CommunityService.getPosts.mockResolvedValue({ docs: [] });
        const res = mockResponse();
        await runController(controller.getPosts, authedReq({ query: { page: "1", limit: "10" } }), res);

        expect(CommunityService.getPosts).toHaveBeenCalledWith(
            { _id: "u1", role: "Customer" },
            { page: "1", limit: "10" }
        );
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("getPostById passes post id and requester", async () => {
        CommunityService.getPostById.mockResolvedValue({ _id: "p1" });
        const res = mockResponse();
        await runController(controller.getPostById, authedReq({ params: { id: "p1" } }), res);
        expect(CommunityService.getPostById).toHaveBeenCalledWith("p1", "u1");
    });

    describe("createPost", () => {
        it("rejects empty content with 400", async () => {
            const res = mockResponse();
            const next = await runController(controller.createPost, authedReq({ body: { content: "   " } }), res);
            expectApiError(next, 400);
            expect(CommunityService.createPost).not.toHaveBeenCalled();
        });

        it("creates the post with the optional multer image", async () => {
            CommunityService.createPost.mockResolvedValue({ _id: "p1" });
            const file = { originalname: "img.png" };
            const res = mockResponse();
            await runController(
                controller.createPost,
                authedReq({ body: { content: "hello", visibility: "private" }, file }),
                res
            );

            expect(CommunityService.createPost).toHaveBeenCalledWith(
                "u1", { content: "hello", visibility: "private" }, file
            );
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("passes null when no image is attached", async () => {
            CommunityService.createPost.mockResolvedValue({});
            const res = mockResponse();
            await runController(controller.createPost, authedReq({ body: { content: "hello" } }), res);
            expect(CommunityService.createPost).toHaveBeenCalledWith("u1", expect.any(Object), null);
        });
    });

    describe("updatePost", () => {
        it("rejects explicit empty content", async () => {
            const res = mockResponse();
            const next = await runController(
                controller.updatePost,
                authedReq({ params: { id: "p1" }, body: { content: "  " } }),
                res
            );
            expectApiError(next, 400);
        });

        it("allows visibility-only updates", async () => {
            CommunityService.updatePost.mockResolvedValue({ _id: "p1" });
            const res = mockResponse();
            await runController(
                controller.updatePost,
                authedReq({ params: { id: "p1" }, body: { visibility: "public" } }),
                res
            );
            expect(CommunityService.updatePost).toHaveBeenCalledWith("p1", { content: undefined, visibility: "public" });
        });
    });

    it("deletePost returns 200 with empty payload", async () => {
        CommunityService.deletePost.mockResolvedValue();
        const res = mockResponse();
        await runController(controller.deletePost, authedReq({ params: { id: "p1" } }), res);
        expect(CommunityService.deletePost).toHaveBeenCalledWith("p1");
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: {} }));
    });

    it("toggleLike returns the like state", async () => {
        CommunityService.toggleLike.mockResolvedValue({ likesCount: 3, isLiked: true });
        const res = mockResponse();
        await runController(controller.toggleLike, authedReq({ params: { id: "p1" } }), res);
        expect(CommunityService.toggleLike).toHaveBeenCalledWith("p1", "u1");
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: { likesCount: 3, isLiked: true } })
        );
    });

    it("getComments paginates comments for the post", async () => {
        CommunityService.getComments.mockResolvedValue({ docs: [] });
        const res = mockResponse();
        await runController(
            controller.getComments,
            authedReq({ params: { id: "p1" }, query: { page: "2", limit: "5" } }),
            res
        );
        expect(CommunityService.getComments).toHaveBeenCalledWith("p1", { page: "2", limit: "5" });
    });

    describe("addComment", () => {
        it("rejects empty comments", async () => {
            const res = mockResponse();
            const next = await runController(
                controller.addComment,
                authedReq({ params: { id: "p1" }, body: {} }),
                res
            );
            expectApiError(next, 400);
        });

        it("adds the comment and returns 201", async () => {
            CommunityService.addComment.mockResolvedValue({ _id: "c1" });
            const res = mockResponse();
            await runController(
                controller.addComment,
                authedReq({ params: { id: "p1" }, body: { content: "nice" } }),
                res
            );
            expect(CommunityService.addComment).toHaveBeenCalledWith("p1", "u1", "nice");
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    it("deleteComment passes the current user for the broadcast payload", async () => {
        CommunityService.deleteComment.mockResolvedValue();
        const res = mockResponse();
        await runController(controller.deleteComment, authedReq({ params: { id: "c1" } }), res);
        expect(CommunityService.deleteComment).toHaveBeenCalledWith("c1", "u1");
    });
});
