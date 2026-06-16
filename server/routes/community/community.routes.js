import express from "express";
import multer from "multer";
import {
    getPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    getComments,
    addComment,
    deleteComment
} from "../../controllers/community.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { ApiError } from "../../utils/ApiError.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new ApiError(400, "Only image files are allowed"), false);
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

router.use(verifyJWT);

// Feed
router.get("/posts", getPosts);
router.post("/posts", upload.single("image"), createPost);

// Single post
router.get("/posts/:id", getPostById);
router.patch("/posts/:id", checkOwnership("Post"), updatePost);
router.delete("/posts/:id", checkOwnership("Post"), deletePost);

// Likes
router.post("/posts/:id/like", toggleLike);

// Comments
router.get("/posts/:id/comments", getComments);
router.post("/posts/:id/comments", addComment);
router.delete("/comments/:id", checkOwnership("Comment"), deleteComment);

export default router;
