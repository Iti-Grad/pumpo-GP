import express from "express";
import multer from "multer";
import {
    createProgressPhoto,
    getProgressPhotos,
    getProgressPhotoById,
    deleteProgressPhoto
} from "../../controllers/progress.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership, requireActiveSubscription } from "../../middleware/permission.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";
import { ApiError } from "../../utils/ApiError.js";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, done) => (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)
        ? done(null, true)
        : done(new ApiError(400, "Only JPEG, PNG, and WebP images are allowed!")))
}).fields(["front", "side", "back"].map((name) => ({ name, maxCount: 1 })));

const uploadPhotos = (req, res, next) => upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
        return next(new ApiError(400, error.code === "LIMIT_FILE_SIZE" ? "Each photo can be at most 5 MB" : "Send one front, one side and one back photo"));
    }
    next(error);
});

const router = express.Router();

router.use(verifyJWT);

router.post("/", requireActiveSubscription, uploadPhotos, createProgressPhoto);
router.get("/", validate(schemas.query.records, "query"), getProgressPhotos);
router.get("/:id", checkOwnership("ProgressPhoto"), getProgressPhotoById);
// Always allowed, also after the subscription ends: these are private body photos
router.delete("/:id", checkOwnership("ProgressPhoto"), deleteProgressPhoto);

export default router;
