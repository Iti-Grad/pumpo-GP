import express from "express";
import {
    sendRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    removeConnection,
    getMyConnections,
    getPendingRequests,
    getSentRequests
} from "../../controllers/connection.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.use(verifyJWT);

// List routes — must come before /:userId to avoid Express treating them as a userId param
router.get("/", getMyConnections);
router.get("/pending", getPendingRequests);
router.get("/sent", getSentRequests);

// Action routes — specific sub-paths before the bare /:userId DELETE
router.post("/:userId", sendRequest);
router.patch("/:userId/accept", acceptRequest);
router.delete("/:userId/reject", rejectRequest);
router.delete("/:userId/cancel", cancelRequest);
router.delete("/:userId", removeConnection);

export default router;
