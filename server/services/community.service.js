import { Post } from "../models/Post.model.js";
import { Comment } from "../models/Comment.model.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { Notification } from "../models/Notification.model.js";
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

        try {
            const post = await Post.create({ userId, content, imageUrl, visibility });
            const enriched = await enrichPost(post.toObject(), userId);

            try {
                getIO().to("community_feed").emit("feed:post_created", {
                    post: enriched,
                    authorId: userId.toString()
                });
            } catch (err) {
                console.warn("⚠️ feed:post_created socket emit failed:", err.message);
            }

            return enriched;
        } catch (err) {
            if (imageUrl) await deleteImageFromSupabase(imageUrl);
            throw err;
        }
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

        try {
            getIO().to("community_feed").emit("feed:post_deleted", {
                postId: postId.toString(),
                deletedByUserId: post.userId.toString()
            });
        } catch (err) {
            console.warn("⚠️ feed:post_deleted socket emit failed:", err.message);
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
        const postAuthorId = post.userId.toString();
        const likerId      = userId.toString();

        try {
            getIO().to("community_feed").emit("feed:like_updated", {
                postId: postId.toString(),
                likesCount: result.likesCount,
                likedByUserId: likerId
            });
        } catch (err) {
            console.warn("⚠️ feed:like_updated socket emit failed:", err.message);
        }

        // Send (or remove) a POST_LIKED notification to the post author — skip self-likes
        if (postAuthorId !== likerId) {
            if (!alreadyLiked) {
                // Only notify once per (liker, post) pair — avoid duplicate on like→unlike→like
                const existingLikeNotif = await Notification.exists({
                    recipientId: post.userId,
                    senderId: userId,
                    type: "POST_LIKED",
                    "metadata.postId": postId.toString()
                });
                if (!existingLikeNotif) {
                    const likerProfile = await Profile.findOne({ userId }).select("fullName").lean();
                    const likerName = likerProfile?.fullName || "Someone";
                    NotificationService.sendNotification(
                        post.userId,
                        userId,
                        "POST_LIKED",
                        "New Like",
                        `${likerName} liked your post`,
                        { postId: postId.toString() }
                    ).catch(err => console.warn("⚠️ POST_LIKED notification failed:", err.message));
                }
            } else {
                // Remove the like notification when the user unlikes
                NotificationService.deleteAndNotify(
                    post.userId,
                    userId,
                    "POST_LIKED",
                    { "metadata.postId": postId.toString() }
                ).catch(err => console.warn("⚠️ POST_LIKED removal failed:", err.message));
            }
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
        const post = await Post.findById(postId).select("userId").lean();
        if (!post) throw new ApiError(404, "Post not found");

        const comment = await Comment.create({ postId, userId, content });
        const enriched = await enrichComment(comment.toObject());

        try {
            getIO().to("community_feed").emit("feed:comment_added", {
                postId: postId.toString(),
                comment: enriched,
                commenterId: userId.toString()
            });
        } catch (err) {
            console.warn("⚠️ feed:comment_added socket emit failed:", err.message);
        }

        // Notify the post author — skip if they're the commenter
        const postAuthorId = post.userId.toString();
        if (postAuthorId !== userId.toString()) {
            const commenterProfile = await Profile.findOne({ userId }).select("fullName").lean();
            const commenterName = commenterProfile?.fullName || "Someone";
            NotificationService.sendNotification(
                post.userId,
                userId,
                "POST_COMMENTED",
                "New Comment",
                `${commenterName} commented on your post`,
                { postId: postId.toString() }
            ).catch(err => console.warn("⚠️ POST_COMMENTED notification failed:", err.message));
        }

        return enriched;
    }

    /**
     * @description Delete a comment
     */
    static async deleteComment(commentId, deletedByUserId) {
        const comment = await Comment.findByIdAndDelete(commentId).lean();
        if (!comment) throw new ApiError(404, "Comment not found");

        try {
            getIO().to("community_feed").emit("feed:comment_deleted", {
                postId: comment.postId.toString(),
                commentId: commentId.toString(),
                deletedByUserId: deletedByUserId.toString()
            });
        } catch (err) {
            console.warn("⚠️ feed:comment_deleted socket emit failed:", err.message);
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
