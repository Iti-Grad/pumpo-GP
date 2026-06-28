import { Router } from "express";
import {
    getProfile,
    updateProfile,
    updateAddress,
    requestCoach,
    uploadAvatar,
    getCoaches,
    getCoachById,
} from "../../controllers/user.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";
import multer from "multer";
import { ApiError } from "../../utils/ApiError.js";

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new ApiError(400, "Only JPEG, PNG, and WebP images are allowed!"), false);
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const uploadAvatarMiddleware = (req, res, next) => {
    upload.single("avatar")(req, res, (err) => {
        if (err) {
            if (err.code === "LIMIT_FILE_SIZE") {
                return next(new ApiError(400, "File size limit exceeded. Max is 5 MB."));
            }
            return next(err);
        }
        next();
    });
};

const router = Router();

// Public coach browsing routes (no auth required)
router.get("/coaches", getCoaches);
router.get("/coaches/:id", getCoachById);

router.use(verifyJWT);

router.get("/profile", getProfile);
router.patch("/update-profile", validate(schemas.user.updateProfile), updateProfile);
router.post("/address", validate(schemas.user.address), updateAddress);
router.post("/request-coach", requestCoach);
router.patch("/avatar", uploadAvatarMiddleware, uploadAvatar);

export default router;
