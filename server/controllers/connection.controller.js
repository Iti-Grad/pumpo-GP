import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ConnectionService } from "../services/connection.service.js";

const sendRequest = asyncHandler(async (req, res) => {
    const connection = await ConnectionService.sendRequest(req.user._id, req.params.userId);
    return res.status(201).json(new ApiResponse(201, connection, "Connection request sent"));
});

const acceptRequest = asyncHandler(async (req, res) => {
    const connection = await ConnectionService.acceptRequest(req.user._id, req.params.userId);
    return res.status(200).json(new ApiResponse(200, connection, "Connection accepted"));
});

const rejectRequest = asyncHandler(async (req, res) => {
    await ConnectionService.rejectRequest(req.user._id, req.params.userId);
    return res.status(200).json(new ApiResponse(200, {}, "Connection request rejected"));
});

const cancelRequest = asyncHandler(async (req, res) => {
    await ConnectionService.cancelRequest(req.user._id, req.params.userId);
    return res.status(200).json(new ApiResponse(200, {}, "Connection request cancelled"));
});

const removeConnection = asyncHandler(async (req, res) => {
    await ConnectionService.removeConnection(req.user._id, req.params.userId);
    return res.status(200).json(new ApiResponse(200, {}, "Connection removed"));
});

const getMyConnections = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await ConnectionService.getMyConnections(req.user._id, { page, limit });
    return res.status(200).json(new ApiResponse(200, result, "Connections fetched successfully"));
});

const getPendingRequests = asyncHandler(async (req, res) => {
    const requests = await ConnectionService.getPendingRequests(req.user._id);
    return res.status(200).json(new ApiResponse(200, requests, "Pending requests fetched successfully"));
});

const getSentRequests = asyncHandler(async (req, res) => {
    const requests = await ConnectionService.getSentRequests(req.user._id);
    return res.status(200).json(new ApiResponse(200, requests, "Sent requests fetched successfully"));
});

export {
    sendRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    removeConnection,
    getMyConnections,
    getPendingRequests,
    getSentRequests
};
