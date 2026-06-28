import express from "express";
import {
    createProgressPhoto,
    getProgressPhotos,
    getProgressPhotoById,
    deleteProgressPhoto
} from "../../controllers/progress.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.post("/", validate(schemas.fitness.progressPhoto), createProgressPhoto);
router.get("/", getProgressPhotos);
router.get("/:id", checkOwnership("ProgressPhoto"), getProgressPhotoById);
router.delete("/:id", checkOwnership("ProgressPhoto"), deleteProgressPhoto);

export default router;
