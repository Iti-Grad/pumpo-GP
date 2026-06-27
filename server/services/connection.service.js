import { Connection } from "../models/Connection.model.js";
import { Profile } from "../models/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { NotificationService } from "./notification.service.js";

async function enrichConnectionDoc(doc, requestingUserId) {
    const requestingStr = requestingUserId.toString();
    const isRequester = doc.requesterId.toString() === requestingStr;
    const otherUserId = isRequester ? doc.receiverId : doc.requesterId;

    const profile = await Profile.findOne({ userId: otherUserId })
        .select("fullName avatar")
        .lean();

    return {
        _id: doc._id,
        status: doc.status,
        createdAt: doc.createdAt,
        createdAtReadable: doc.createdAtReadable,
        user: {
            _id: otherUserId,
            fullName: profile?.fullName || null,
            avatar: profile?.avatar || null
        }
    };
}

class ConnectionService {
    static async sendRequest(requesterId, receiverId) {
        if (requesterId.toString() === receiverId.toString()) {
            throw new ApiError(400, "You cannot connect with yourself");
        }

        const existing = await Connection.findOne({
            $or: [
                { requesterId, receiverId },
                { requesterId: receiverId, receiverId: requesterId }
            ]
        });

        if (existing) {
            if (existing.status === "accepted") {
                throw new ApiError(409, "You are already connected");
            }
            throw new ApiError(409, "A connection request already exists between these users");
        }

        const connection = await Connection.create({ requesterId, receiverId });

        // Notify the receiver about the incoming connection request
        const senderProfile = await Profile.findOne({ userId: requesterId }).select("fullName").lean();
        const senderName = senderProfile?.fullName || "Someone";
        NotificationService.sendNotification(
            receiverId,
            requesterId,
            "CONNECTION_REQUEST",
            "Connection Request",
            `${senderName} sent you a connection request`,
            { requesterId: requesterId.toString() }
        ).catch(err => console.warn("⚠️ Connection request notification failed:", err.message));

        return connection.toObject();
    }

    static async acceptRequest(receiverId, requesterId) {
        const connection = await Connection.findOneAndUpdate(
            { requesterId, receiverId, status: "pending" },
            { $set: { status: "accepted" } },
            { new: true }
        ).lean();

        if (!connection) throw new ApiError(404, "Pending connection request not found");

        // Notify the original requester that their request was accepted
        const acceptorProfile = await Profile.findOne({ userId: receiverId }).select("fullName").lean();
        const acceptorName = acceptorProfile?.fullName || "Someone";
        NotificationService.sendNotification(
            requesterId,
            receiverId,
            "CONNECTION_ACCEPTED",
            "Connection Accepted",
            `${acceptorName} accepted your connection request`,
            { acceptorId: receiverId.toString() }
        ).catch(err => console.warn("⚠️ Connection accepted notification failed:", err.message));

        return connection;
    }

    static async rejectRequest(receiverId, requesterId) {
        const connection = await Connection.findOneAndDelete({
            requesterId,
            receiverId,
            status: "pending"
        }).lean();

        if (!connection) throw new ApiError(404, "Pending connection request not found");
    }

    static async cancelRequest(requesterId, receiverId) {
        const connection = await Connection.findOneAndDelete({
            requesterId,
            receiverId,
            status: "pending"
        }).lean();

        if (!connection) throw new ApiError(404, "Pending connection request not found");

        // Remove the CONNECTION_REQUEST notification from the receiver's panel.
        // Awaited (with guard) so the socket event fires before the HTTP response
        // reaches the sender — prevents a race where resend creates N2 before B
        // removes N1 from their store.
        try {
            await NotificationService.deleteAndNotify(receiverId, requesterId, "CONNECTION_REQUEST");
        } catch (err) {
            console.warn("⚠️ Failed to remove connection request notification:", err.message);
        }
    }

    static async removeConnection(userId, targetId) {
        const connection = await Connection.findOneAndDelete({
            $or: [
                { requesterId: userId, receiverId: targetId },
                { requesterId: targetId, receiverId: userId }
            ],
            status: "accepted"
        }).lean();

        if (!connection) throw new ApiError(404, "Connection not found");
    }

    static async getMyConnections(userId, { page = 1, limit = 20 }) {
        const result = await Connection.paginate(
            {
                $or: [{ requesterId: userId }, { receiverId: userId }],
                status: "accepted"
            },
            { page, limit, sort: "-createdAt", lean: true }
        );

        const enrichedDocs = await Promise.all(
            result.docs.map(doc => enrichConnectionDoc(doc, userId))
        );

        return { ...result, docs: enrichedDocs };
    }

    static async getPendingRequests(userId) {
        const requests = await Connection.find({ receiverId: userId, status: "pending" })
            .sort("-createdAt")
            .lean();

        return Promise.all(
            requests.map(async doc => {
                const profile = await Profile.findOne({ userId: doc.requesterId })
                    .select("fullName avatar")
                    .lean();
                return {
                    _id: doc._id,
                    status: doc.status,
                    createdAt: doc.createdAt,
                    createdAtReadable: doc.createdAtReadable,
                    requester: {
                        _id: doc.requesterId,
                        fullName: profile?.fullName || null,
                        avatar: profile?.avatar || null
                    }
                };
            })
        );
    }

    static async getSentRequests(userId) {
        const requests = await Connection.find({ requesterId: userId, status: "pending" })
            .sort("-createdAt")
            .lean();

        return Promise.all(
            requests.map(async doc => {
                const profile = await Profile.findOne({ userId: doc.receiverId })
                    .select("fullName avatar")
                    .lean();
                return {
                    _id: doc._id,
                    status: doc.status,
                    createdAt: doc.createdAt,
                    createdAtReadable: doc.createdAtReadable,
                    receiver: {
                        _id: doc.receiverId,
                        fullName: profile?.fullName || null,
                        avatar: profile?.avatar || null
                    }
                };
            })
        );
    }

    // Helper used by CommunityService to resolve connection IDs for feed filtering
    static async getConnectionIds(userId) {
        const connections = await Connection.find({
            $or: [{ requesterId: userId }, { receiverId: userId }],
            status: "accepted"
        }).select("requesterId receiverId").lean();

        const userStr = userId.toString();
        return connections.map(c =>
            c.requesterId.toString() === userStr ? c.receiverId : c.requesterId
        );
    }
}

export { ConnectionService };
