import { Post } from "../models/Post.model.js";
import { Comment } from "../models/Comment.model.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { supabase } from "../config/supabase.js";
import { ConnectionService } from "./connection.service.js";
import { NotificationService } from "./notification.service.js";
import { getIO } from "../config/socket.js";

// Reuse the existing Supabase bucket with a posts/ prefix — no new bucket needed
const BUCKET_NAME = "pdf-library";
const POSTS_PREFIX = "posts";

// Upload an image buffer to Supabase and return the public URL
async function uploadImageToSupabase(file) {
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.]/g, "_");
    const fileName = `${POSTS_PREFIX}/${Date.now()}-${cleanName}`;

    const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file.buffer, {
            contentType: file.mimetype,
            upsert: true
        });

    if (error) {
        throw new ApiError(500, `Image upload failed: ${error.message}`);
    }

    const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(fileName);

    return publicUrl;
}

// Delete an image from Supabase by its public URL
async function deleteImageFromSupabase(imageUrl) {
    if (!imageUrl) return;
    const pathParts = imageUrl.split(`/${BUCKET_NAME}/`);
    const filePath = pathParts.length > 1 ? pathParts[1] : imageUrl.split("/").pop();
    await supabase.storage.from(BUCKET_NAME).remove([filePath]);
}

// Enrich a plain post object with author info, likesCount, commentsCount, isLiked
async function enrichPost(post, requestingUserId) {
    const [profile, user, commentsCount] = await Promise.all([
        Profile.findOne({ userId: post.userId }).select("fullName avatar").lean(),
        User.findById(post.userId).select("role").lean(),
        Comment.countDocuments({ postId: post._id })
    ]);

    const likesArray = post.likes.map(id => id.toString());

    return {
        _id: post._id,
        content: post.content,
        imageUrl: post.imageUrl,
        visibility: post.visibility,
        likesCount: likesArray.length,
        commentsCount,
        isLiked: requestingUserId
            ? likesArray.includes(requestingUserId.toString())
            : false,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
        createdAtReadable: post.createdAtReadable,
        author: {
            _id: post.userId,
            fullName: profile?.fullName || null,
            avatar: profile?.avatar || null,
            isPro: user?.role === "Coach",
            role: user?.role || null
        }
    };
}

// Enrich a plain comment with author info
async function enrichComment(comment) {
    const profile = await Profile.findOne({ userId: comment.userId })
        .select("fullName avatar")
        .lean();

    return {
        _id: comment._id,
        postId: comment.postId,
        content: comment.content,
        createdAt: comment.createdAt,
        createdAtReadable: comment.createdAtReadable,
        author: {
            _id: comment.userId,
            fullName: profile?.fullName || null,
            avatar: profile?.avatar || null
        }
    };
}

// Resolve role-based room name for a user
function userRoom(user) {
    if (user.role === "Coach") return `coach_${user._id}`;
    if (user.role === "Customer") return `customer_${user._id}`;
    return `admin_${user._id}`;
}

class CommunityService {
    /**
     * @description Get paginated feed of all posts
     */
    static async getPosts(requestingUser, { page = 1, limit = 10 }) {
        const requestingUserId = requestingUser._id ?? requestingUser;
        const isAdmin = requestingUser.role === "Admin";

        let filter;
        if (isAdmin) {
            filter = {};
        } else {
            const connectedIds = await ConnectionService.getConnectionIds(requestingUserId);
            filter = {
                $or: [
                    { visibility: "public" },
                    { visibility: "private", userId: { $in: [...connectedIds, requestingUserId] } }
                ]
            };
        }

        const result = await Post.paginate(filter, {
            page,
            limit,
            sort: "-createdAt",
            lean: true
        });

        const enrichedDocs = await Promise.all(
            result.docs.map(post => enrichPost(post, requestingUserId))
        );

        return { ...result, docs: enrichedDocs };
    }

    /**
     * @description Get a single post by ID
     */
    static async getPostById(postId, requestingUserId) {
        const post = await Post.findById(postId).lean();
        if (!post) throw new ApiError(404, "Post not found");

        if (post.visibility === "private") {
            const isOwner = post.userId.toString() === requestingUserId.toString();
            if (!isOwner) {
                const connectedIds = await ConnectionService.getConnectionIds(requestingUserId);
                const isConnected = connectedIds.map(id => id.toString()).includes(post.userId.toString());
                if (!isConnected) throw new ApiError(403, "This post is private");
            }
        }

        return enrichPost(post, requestingUserId);
    }

    /**
     * @description Create a new post, optionally with an image
     */
    static async createPost(userId, { content, visibility }, imageFile) {
        let imageUrl = null;

        if (imageFile) {
            imageUrl = await uploadImageToSupabase(imageFile);
        }

        let enrichedPost;
        try {
            const post = await Post.create({ userId, content, imageUrl, visibility });
            enrichedPost = await enrichPost(post.toObject(), userId);
        } catch (err) {
            if (imageUrl) await deleteImageFromSupabase(imageUrl);
            throw err;
        }

        // Push new post in real-time to all connections' feed
        try {
            const io = getIO();
            const connectedIds = await ConnectionService.getConnectionIds(userId);
            if (connectedIds.length > 0) {
                const connectedUsers = await User.find({ _id: { $in: connectedIds } })
                    .select("_id role")
                    .lean();
                for (const u of connectedUsers) {
                    io.to(userRoom(u)).emit("post_new", enrichedPost);
                }
            }
        } catch {
            // socket may not be available in test environments
        }

        return enrichedPost;
    }

    /**
     * @description Update a post's content or image
     */
    static async updatePost(postId, { content, visibility }) {
        const update = {};
        if (content !== undefined) update.content = content;
        if (visibility !== undefined) update.visibility = visibility;

        const post = await Post.findByIdAndUpdate(
            postId,
            { $set: update },
            { new: true, runValidators: true }
        ).lean();

        if (!post) throw new ApiError(404, "Post not found");
        return post;
    }

    /**
     * @description Delete a post and all its comments
     */
    static async deletePost(postId) {
        const post = await Post.findByIdAndDelete(postId).lean();
        if (!post) throw new ApiError(404, "Post not found");

        await Comment.deleteMany({ postId });

        if (post.imageUrl) {
            await deleteImageFromSupabase(post.imageUrl);
        }

        // Notify everyone viewing this post that it's gone
        try {
            const io = getIO();
            io.to(`post_${postId}`).emit("post_deleted", { postId: postId.toString() });
        } catch {
            // socket may not be available
        }
    }

    /**
     * @description Toggle like on a post — add if not liked, remove if already liked
     */
    static async toggleLike(postId, userId) {
        const post = await Post.findById(postId);
        if (!post) throw new ApiError(404, "Post not found");

        const alreadyLiked = post.likes.some(id => id.toString() === userId.toString());

        if (alreadyLiked) {
            post.likes.pull(userId);
        } else {
            post.likes.push(userId);
        }

        await post.save();

        const result = { likesCount: post.likes.length, isLiked: !alreadyLiked };

        // Broadcast updated like count to all viewers of this post
        try {
            const io = getIO();
            io.to(`post_${postId}`).emit("post_liked", {
                postId: postId.toString(),
                likesCount: result.likesCount,
                likedByUserId: userId.toString()
            });
        } catch {
            // socket may not be available
        }

        // Notify the post owner when someone (not themselves) likes
        if (!alreadyLiked && post.userId.toString() !== userId.toString()) {
            Profile.findOne({ userId }).select("fullName").lean().then(profile => {
                const name = profile?.fullName || "Someone";
                NotificationService.sendNotification(
                    post.userId,
                    userId,
                    "POST_LIKED",
                    "New Like",
                    `${name} liked your post`,
                    { postId: postId.toString() }
                ).catch(err => console.warn("⚠️ Like notification failed:", err.message));
            }).catch(() => {});
        }

        return result;
    }

    /**
     * @description Get paginated comments for a post
     */
    static async getComments(postId, { page = 1, limit = 10 }) {
        const postExists = await Post.exists({ _id: postId });
        if (!postExists) throw new ApiError(404, "Post not found");

        const result = await Comment.paginate({ postId }, {
            page,
            limit,
            sort: "-createdAt",
            lean: true
        });

        const enrichedDocs = await Promise.all(
            result.docs.map(comment => enrichComment(comment))
        );

        return { ...result, docs: enrichedDocs };
    }

    /**
     * @description Add a comment to a post
     */
    static async addComment(postId, userId, content) {
        const post = await Post.findById(postId).lean();
        if (!post) throw new ApiError(404, "Post not found");

        const comment = await Comment.create({ postId, userId, content });
        const enrichedComment = await enrichComment(comment.toObject());

        // Push the new comment in real-time to all viewers of this post
        try {
            const io = getIO();
            io.to(`post_${postId}`).emit("post_comment_added", {
                postId: postId.toString(),
                comment: enrichedComment
            });
        } catch {
            // socket may not be available
        }

        // Notify the post owner when someone (not themselves) comments
        if (post.userId.toString() !== userId.toString()) {
            Profile.findOne({ userId }).select("fullName").lean().then(profile => {
                const name = profile?.fullName || "Someone";
                NotificationService.sendNotification(
                    post.userId,
                    userId,
                    "POST_COMMENT",
                    "New Comment",
                    `${name} commented on your post`,
                    { postId: postId.toString() }
                ).catch(err => console.warn("⚠️ Comment notification failed:", err.message));
            }).catch(() => {});
        }

        return enrichedComment;
    }

    /**
     * @description Delete a comment
     */
    static async deleteComment(commentId) {
        const comment = await Comment.findByIdAndDelete(commentId).lean();
        if (!comment) throw new ApiError(404, "Comment not found");

        // Notify all viewers of the post that this comment was removed
        try {
            const io = getIO();
            io.to(`post_${comment.postId}`).emit("post_comment_deleted", {
                postId: comment.postId.toString(),
                commentId: comment._id.toString()
            });
        } catch {
            // socket may not be available
        }
    }

    // ── Admin-only methods (no visibility / connection checks) ────────────────

    static async adminGetAllPosts({ page = 1, limit = 10, userSearch, visibility, search } = {}) {
        const filter = {};

        if (userSearch) {
            const regex = { $regex: userSearch, $options: "i" };
            const [matchedUsers, matchedProfiles] = await Promise.all([
                User.find({ email: regex }).select("_id").lean(),
                Profile.find({ fullName: regex }).select("userId").lean(),
            ]);
            const ids = [
                ...matchedUsers.map(u => u._id.toString()),
                ...matchedProfiles.map(p => p.userId.toString()),
            ];
            filter.userId = { $in: [...new Set(ids)] };
        }

        if (visibility) filter.visibility = visibility;
        if (search) filter.content = { $regex: search, $options: "i" };

        const result = await Post.paginate(filter, {
            page,
            limit,
            sort: "-createdAt",
            lean: true
        });

        const enrichedDocs = await Promise.all(
            result.docs.map(post => enrichPost(post, null))
        );

        return { ...result, docs: enrichedDocs };
    }

    static async adminGetPostById(postId) {
        const post = await Post.findById(postId).lean();
        if (!post) throw new ApiError(404, "Post not found");
        return enrichPost(post, null);
    }
}

export { CommunityService };
