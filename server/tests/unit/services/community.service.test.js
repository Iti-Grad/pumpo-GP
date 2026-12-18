import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

const uploadMock = vi.fn();
const getPublicUrlMock = vi.fn();
const removeMock = vi.fn();
const emitMock = vi.fn();
const toMock = vi.fn(() => ({ emit: emitMock }));

vi.mock("../../../models/Post.model.js", () => ({
    Post: {
        paginate: vi.fn(),
        findById: vi.fn(),
        create: vi.fn(),
        findByIdAndUpdate: vi.fn(),
        findByIdAndDelete: vi.fn(),
        exists: vi.fn(),
    },
}));
vi.mock("../../../models/Comment.model.js", () => ({
    Comment: {
        countDocuments: vi.fn(),
        paginate: vi.fn(),
        create: vi.fn(),
        deleteMany: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}));
vi.mock("../../../models/User.model.js", () => ({
    User: { findById: vi.fn(), find: vi.fn() },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn(), find: vi.fn() },
}));
vi.mock("../../../models/Notification.model.js", () => ({
    Notification: { exists: vi.fn() },
}));
vi.mock("../../../config/supabase.js", () => ({
    supabase: {
        storage: {
            from: vi.fn(() => ({
                upload: uploadMock,
                getPublicUrl: getPublicUrlMock,
                remove: removeMock,
            })),
        },
    },
}));
vi.mock("../../../config/socket.js", () => ({
    getIO: vi.fn(() => ({ to: toMock })),
}));
vi.mock("../../../services/connection.service.js", () => ({
    ConnectionService: { getConnectionIds: vi.fn(async () => []) },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: {
        sendNotification: vi.fn(async () => ({})),
        deleteAndNotify: vi.fn(async () => ({})),
    },
}));

const { Post } = await import("../../../models/Post.model.js");
const { Comment } = await import("../../../models/Comment.model.js");
const { User } = await import("../../../models/User.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { Notification } = await import("../../../models/Notification.model.js");
const { ConnectionService } = await import("../../../services/connection.service.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { CommunityService } = await import("../../../services/community.service.js");

const flushAsync = () => new Promise((resolve) => setImmediate(resolve));

// Default enrichment stubs so enrichPost/enrichComment resolve
const stubEnrichment = () => {
    Profile.findOne.mockReturnValue(mockQuery({ fullName: "Author", avatar: "a.png" }));
    User.findById.mockReturnValue(mockQuery({ role: "Coach" }));
    Comment.countDocuments.mockResolvedValue(2);
};

const makePost = (overrides = {}) => ({
    _id: "p1",
    userId: "author1",
    content: "hello",
    imageUrl: null,
    visibility: "public",
    likes: [],
    ...overrides,
});

describe("CommunityService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "warn").mockImplementation(() => {});
        stubEnrichment();
    });

    describe("getPosts", () => {
        it("shows admins every post without connection filtering", async () => {
            Post.paginate.mockResolvedValue({ docs: [makePost()], totalDocs: 1 });

            const result = await CommunityService.getPosts({ _id: "a1", role: "Admin" }, { page: 1, limit: 10 });

            expect(ConnectionService.getConnectionIds).not.toHaveBeenCalled();
            expect(Post.paginate).toHaveBeenCalledWith({}, expect.objectContaining({ page: 1, limit: 10 }));
            expect(result.docs[0]).toMatchObject({
                _id: "p1",
                likesCount: 0,
                commentsCount: 2,
                author: expect.objectContaining({ fullName: "Author", isPro: true }),
            });
        });

        it("filters non-admins to public posts plus private posts from connections/self", async () => {
            ConnectionService.getConnectionIds.mockResolvedValue(["friend1"]);
            Post.paginate.mockResolvedValue({ docs: [], totalDocs: 0 });

            await CommunityService.getPosts({ _id: "u1", role: "Customer" }, { page: 1, limit: 10 });

            expect(Post.paginate).toHaveBeenCalledWith(
                {
                    $or: [
                        { visibility: "public" },
                        { visibility: "private", userId: { $in: ["friend1", "u1"] } },
                    ],
                },
                expect.any(Object)
            );
        });

        it("marks isLiked for posts the requester liked", async () => {
            Post.paginate.mockResolvedValue({ docs: [makePost({ likes: ["u1"] })], totalDocs: 1 });

            const result = await CommunityService.getPosts({ _id: "u1", role: "Customer" }, {});
            expect(result.docs[0]).toMatchObject({ likesCount: 1, isLiked: true });
        });
    });

    describe("getPostById", () => {
        it("throws 404 when the post is missing", async () => {
            Post.findById.mockReturnValue(mockQuery(null));
            await expect(CommunityService.getPostById("nope", "u1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("returns public posts to anyone", async () => {
            Post.findById.mockReturnValue(mockQuery(makePost()));
            const result = await CommunityService.getPostById("p1", "u1");
            expect(result._id).toBe("p1");
        });

        it("returns private posts to the owner", async () => {
            Post.findById.mockReturnValue(mockQuery(makePost({ visibility: "private", userId: "u1" })));
            await expect(CommunityService.getPostById("p1", "u1")).resolves.toMatchObject({ _id: "p1" });
            expect(ConnectionService.getConnectionIds).not.toHaveBeenCalled();
        });

        it("returns private posts to connected users", async () => {
            Post.findById.mockReturnValue(mockQuery(makePost({ visibility: "private", userId: "author1" })));
            ConnectionService.getConnectionIds.mockResolvedValue(["author1"]);
            await expect(CommunityService.getPostById("p1", "u1")).resolves.toMatchObject({ _id: "p1" });
        });

        it("throws 403 for private posts of unconnected users", async () => {
            Post.findById.mockReturnValue(mockQuery(makePost({ visibility: "private", userId: "author1" })));
            ConnectionService.getConnectionIds.mockResolvedValue([]);
            await expect(CommunityService.getPostById("p1", "u1")).rejects.toMatchObject({ statusCode: 403 });
        });
    });

    describe("createPost", () => {
        it("creates a text post and broadcasts feed:post_created", async () => {
            const post = { toObject: () => makePost() };
            Post.create.mockResolvedValue(post);

            const result = await CommunityService.createPost("author1", { content: "hello", visibility: "public" });

            expect(Post.create).toHaveBeenCalledWith({
                userId: "author1", content: "hello", imageUrl: null, visibility: "public",
            });
            expect(toMock).toHaveBeenCalledWith("community_feed");
            expect(emitMock).toHaveBeenCalledWith("feed:post_created", expect.objectContaining({ authorId: "author1" }));
            expect(result._id).toBe("p1");
        });

        it("uploads the image first and stores its public URL", async () => {
            uploadMock.mockResolvedValue({ error: null });
            getPublicUrlMock.mockReturnValue({ data: { publicUrl: "https://cdn/posts/img.png" } });
            Post.create.mockResolvedValue({ toObject: () => makePost({ imageUrl: "https://cdn/posts/img.png" }) });

            await CommunityService.createPost("author1", { content: "pic" }, {
                originalname: "img.png", mimetype: "image/png", buffer: Buffer.from("x"),
            });

            expect(uploadMock).toHaveBeenCalled();
            expect(Post.create).toHaveBeenCalledWith(expect.objectContaining({ imageUrl: "https://cdn/posts/img.png" }));
        });

        it("throws 500 when the image upload fails", async () => {
            uploadMock.mockResolvedValue({ error: { message: "denied" } });
            await expect(
                CommunityService.createPost("author1", { content: "pic" }, {
                    originalname: "img.png", mimetype: "image/png", buffer: Buffer.from("x"),
                })
            ).rejects.toMatchObject({ statusCode: 500 });
            expect(Post.create).not.toHaveBeenCalled();
        });

        it("cleans up the uploaded image when post creation fails", async () => {
            uploadMock.mockResolvedValue({ error: null });
            getPublicUrlMock.mockReturnValue({ data: { publicUrl: "https://cdn/pdf-library/posts/img.png" } });
            removeMock.mockResolvedValue({ error: null });
            Post.create.mockRejectedValue(new Error("validation failed"));

            await expect(
                CommunityService.createPost("author1", { content: "pic" }, {
                    originalname: "img.png", mimetype: "image/png", buffer: Buffer.from("x"),
                })
            ).rejects.toThrow("validation failed");
            expect(removeMock).toHaveBeenCalledWith(["posts/img.png"]);
        });
    });

    describe("updatePost", () => {
        it("updates only provided fields", async () => {
            Post.findByIdAndUpdate.mockReturnValue(mockQuery(makePost({ content: "edited" })));

            const result = await CommunityService.updatePost("p1", { content: "edited" });

            expect(Post.findByIdAndUpdate).toHaveBeenCalledWith(
                "p1",
                { $set: { content: "edited" } },
                { new: true, runValidators: true }
            );
            expect(result.content).toBe("edited");
        });

        it("throws 404 when missing", async () => {
            Post.findByIdAndUpdate.mockReturnValue(mockQuery(null));
            await expect(CommunityService.updatePost("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deletePost", () => {
        it("deletes the post, its comments, its image, and broadcasts", async () => {
            Post.findByIdAndDelete.mockReturnValue(mockQuery(makePost({ imageUrl: "https://cdn/pdf-library/posts/img.png" })));
            Comment.deleteMany.mockResolvedValue({});
            removeMock.mockResolvedValue({ error: null });

            await CommunityService.deletePost("p1");

            expect(Comment.deleteMany).toHaveBeenCalledWith({ postId: "p1" });
            expect(removeMock).toHaveBeenCalledWith(["posts/img.png"]);
            expect(emitMock).toHaveBeenCalledWith("feed:post_deleted", expect.objectContaining({ postId: "p1" }));
        });

        it("throws 404 when missing", async () => {
            Post.findByIdAndDelete.mockReturnValue(mockQuery(null));
            await expect(CommunityService.deletePost("nope")).rejects.toMatchObject({ statusCode: 404 });
            expect(Comment.deleteMany).not.toHaveBeenCalled();
        });
    });

    describe("toggleLike", () => {
        const makeLikablePost = (likes = []) => {
            const arr = [...likes];
            arr.pull = (id) => {
                const i = arr.findIndex((x) => x.toString() === id.toString());
                if (i >= 0) arr.splice(i, 1);
            };
            return {
                _id: "p1",
                userId: "author1",
                likes: arr,
                save: vi.fn(async () => {}),
            };
        };

        it("throws 404 when the post is missing", async () => {
            Post.findById.mockResolvedValue(null);
            await expect(CommunityService.toggleLike("nope", "u1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("likes an unliked post, broadcasts, and notifies the author once", async () => {
            const post = makeLikablePost();
            Post.findById.mockResolvedValue(post);
            Notification.exists.mockResolvedValue(null);
            Profile.findOne.mockReturnValue(mockQuery({ fullName: "Liker" }));

            const result = await CommunityService.toggleLike("p1", "u1");
            await flushAsync();

            expect(result).toEqual({ likesCount: 1, isLiked: true });
            expect(post.save).toHaveBeenCalled();
            expect(emitMock).toHaveBeenCalledWith("feed:like_updated", expect.objectContaining({ likesCount: 1 }));
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "author1", "u1", "POST_LIKED",
                "New Like", expect.stringContaining("Liker"), { postId: "p1" }
            );
        });

        it("does not re-notify when a like notification already exists", async () => {
            const post = makeLikablePost();
            Post.findById.mockResolvedValue(post);
            Notification.exists.mockResolvedValue({ _id: "n1" });

            await CommunityService.toggleLike("p1", "u1");
            await flushAsync();

            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
        });

        it("unlikes a liked post and removes the notification", async () => {
            const post = makeLikablePost(["u1"]);
            Post.findById.mockResolvedValue(post);

            const result = await CommunityService.toggleLike("p1", "u1");
            await flushAsync();

            expect(result).toEqual({ likesCount: 0, isLiked: false });
            expect(NotificationService.deleteAndNotify).toHaveBeenCalledWith(
                "author1", "u1", "POST_LIKED", { "metadata.postId": "p1" }
            );
        });

        it("never notifies on self-likes", async () => {
            const post = makeLikablePost();
            post.userId = "u1";
            Post.findById.mockResolvedValue(post);

            await CommunityService.toggleLike("p1", "u1");
            await flushAsync();

            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
            expect(Notification.exists).not.toHaveBeenCalled();
        });
    });

    describe("getComments", () => {
        it("throws 404 when the post is missing", async () => {
            Post.exists.mockResolvedValue(null);
            await expect(CommunityService.getComments("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });

        it("returns enriched paginated comments", async () => {
            Post.exists.mockResolvedValue({ _id: "p1" });
            Comment.paginate.mockResolvedValue({
                docs: [{ _id: "c1", postId: "p1", userId: "u2", content: "nice" }],
                totalDocs: 1,
            });

            const result = await CommunityService.getComments("p1", { page: 1, limit: 10 });

            expect(result.docs[0]).toMatchObject({
                _id: "c1",
                content: "nice",
                author: expect.objectContaining({ fullName: "Author" }),
            });
        });
    });

    describe("addComment", () => {
        it("throws 404 when the post is missing", async () => {
            Post.findById.mockReturnValue(mockQuery(null));
            await expect(CommunityService.addComment("nope", "u1", "hi")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("creates the comment, broadcasts, and notifies the post author", async () => {
            Post.findById.mockReturnValue(mockQuery({ userId: "author1" }));
            Comment.create.mockResolvedValue({
                toObject: () => ({ _id: "c1", postId: "p1", userId: "u1", content: "hi" }),
            });
            Profile.findOne.mockReturnValue(mockQuery({ fullName: "Commenter" }));

            const result = await CommunityService.addComment("p1", "u1", "hi");
            await flushAsync();

            expect(result._id).toBe("c1");
            expect(emitMock).toHaveBeenCalledWith("feed:comment_added", expect.objectContaining({ postId: "p1" }));
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "author1", "u1", "POST_COMMENTED",
                "New Comment", expect.stringContaining("Commenter"), { postId: "p1" }
            );
        });

        it("skips the notification when the author comments on their own post", async () => {
            Post.findById.mockReturnValue(mockQuery({ userId: "u1" }));
            Comment.create.mockResolvedValue({
                toObject: () => ({ _id: "c1", postId: "p1", userId: "u1", content: "hi" }),
            });

            await CommunityService.addComment("p1", "u1", "hi");
            await flushAsync();

            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
        });
    });

    describe("deleteComment", () => {
        it("deletes the comment and broadcasts feed:comment_deleted", async () => {
            Comment.findByIdAndDelete.mockReturnValue(mockQuery({ _id: "c1", postId: "p1" }));

            await CommunityService.deleteComment("c1", "u1");

            expect(emitMock).toHaveBeenCalledWith("feed:comment_deleted", {
                postId: "p1", commentId: "c1", deletedByUserId: "u1",
            });
        });

        it("throws 404 when missing", async () => {
            Comment.findByIdAndDelete.mockReturnValue(mockQuery(null));
            await expect(CommunityService.deleteComment("nope", "u1")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("adminGetAllPosts", () => {
        it("filters by matched user emails and profile names", async () => {
            User.find.mockReturnValue(mockQuery([{ _id: "u1" }]));
            Profile.find.mockReturnValue(mockQuery([{ userId: "u2" }]));
            Post.paginate.mockResolvedValue({ docs: [], totalDocs: 0 });

            await CommunityService.adminGetAllPosts({ userSearch: "jane", visibility: "private", search: "text" });

            expect(Post.paginate).toHaveBeenCalledWith(
                {
                    userId: { $in: ["u1", "u2"] },
                    visibility: "private",
                    content: { $regex: "text", $options: "i" },
                },
                expect.any(Object)
            );
        });

        it("uses an empty filter by default", async () => {
            Post.paginate.mockResolvedValue({ docs: [], totalDocs: 0 });
            await CommunityService.adminGetAllPosts();
            expect(Post.paginate).toHaveBeenCalledWith({}, expect.any(Object));
        });
    });

    describe("adminGetPostById", () => {
        it("returns any post regardless of visibility", async () => {
            Post.findById.mockReturnValue(mockQuery(makePost({ visibility: "private" })));
            await expect(CommunityService.adminGetPostById("p1")).resolves.toMatchObject({ _id: "p1", isLiked: false });
        });

        it("throws 404 when missing", async () => {
            Post.findById.mockReturnValue(mockQuery(null));
            await expect(CommunityService.adminGetPostById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
