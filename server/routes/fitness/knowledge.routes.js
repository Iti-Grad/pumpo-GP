import { Router } from "express";
import {
    addKnowledge,
    getKnowledgeItems,
    getKnowledgeById,
    updateKnowledge,
    deleteKnowledge
} from "../../controllers/knowledge.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import multer from "multer";

import { ApiError } from "../../utils/ApiError.js";

import { validate, schemas } from "../../middleware/validation.middleware.js";

const router = Router();

// Multer Config: Memory storage preserves the buffer and mimetype
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") {
            cb(null, true);
        } else {
            cb(new ApiError(400, "Only PDF research files are allowed!"), false);
        }
    },
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

router.use(verifyJWT);

router.route("/")
    .post(
        authorizeRoles("Coach", "Admin"),
        upload.single("pdf"),
        validate(schemas.fitness.knowledge),
        addKnowledge
    )
    .get(getKnowledgeItems);

router.route("/:id")
    .get(getKnowledgeById)
    .patch(authorizeRoles("Coach", "Admin"), updateKnowledge)
    .delete(authorizeRoles("Coach", "Admin"), deleteKnowledge);

export default router;
