import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { User } from "../models/User.model.js";

let io = null;

// userId (string) → number of active sockets
const onlineUsers = new Map();

export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "*",
            methods: ["GET", "POST", "PATCH", "DELETE"],
            credentials: true
        }
    });

    // Socket JWT Authentication Middleware
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace("Bearer ", "");

            if (!token) {
                return next(new Error("Authentication error: Token missing"));
            }

            const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
            const user = await User.findById(decoded?._id).select("+isDeleted");

            if (!user) {
                return next(new Error("Authentication error: User not found"));
            }

            if (user.isDeleted) {
                return next(new Error("Authentication error: Account deactivated"));
            }

            if (user.isRestricted) {
                return next(new Error("Authentication error: Account restricted"));
            }

            socket.user = user;
            next();
        } catch (err) {
            return next(new Error("Authentication error: Invalid Token"));
        }
    });

    // Connection handlers
    io.on("connection", (socket) => {
        const { _id, username, role } = socket.user;
        const userId = _id.toString();
        console.log(`🔌 Socket connected: ${socket.id} (User: ${username}, Role: ${role})`);

        // Join appropriate rooms securely based on user role
        if (role === "Coach") {
            const coachRoom = `coach_${_id}`;
            socket.join(coachRoom);
            console.log(`👥 Coach ${username} joined room: ${coachRoom}`);
            socket.emit("room_joined", { room: coachRoom, success: true });
        } else if (role === "Customer") {
            const customerRoom = `customer_${_id}`;
            socket.join(customerRoom);
            console.log(`👥 Customer ${username} joined room: ${customerRoom}`);
            socket.emit("room_joined", { room: customerRoom, success: true });
        } else if (role === "Admin") {
            const adminRoom = "admin_global";
            socket.join(adminRoom);

            const privateAdminRoom = `admin_${_id}`;
            socket.join(privateAdminRoom);

            const coachRoom = `coach_${_id}`;
            socket.join(coachRoom);
            console.log(`👥 Admin ${username} joined rooms: ${adminRoom}, ${privateAdminRoom}, ${coachRoom}`);
            socket.emit("room_joined", { room: adminRoom, success: true });
        }

        // Presence: mark user as online
        const prevCount = onlineUsers.get(userId) || 0;
        onlineUsers.set(userId, prevCount + 1);
        if (prevCount === 0) {
            // First socket for this user — broadcast to everyone else
            socket.broadcast.emit("user_online", { userId });
        }
        // Send current online list to the newly connected socket
        socket.emit("online_users", { userIds: [...onlineUsers.keys()] });

        // Post room subscriptions — clients join to receive real-time like/comment events
        socket.on("join_post_room", ({ postId }) => {
            if (postId) {
                socket.join(`post_${postId}`);
            }
        });

        socket.on("leave_post_room", ({ postId }) => {
            if (postId) {
                socket.leave(`post_${postId}`);
            }
        });

        socket.on("disconnect", () => {
            console.log(`🔌 Socket disconnected: ${socket.id} (User: ${username})`);
            const currentCount = onlineUsers.get(userId) || 1;
            if (currentCount <= 1) {
                onlineUsers.delete(userId);
                io.emit("user_offline", { userId });
            } else {
                onlineUsers.set(userId, currentCount - 1);
            }
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};

export const getOnlineUserIds = () => [...onlineUsers.keys()];

export const disconnectUser = (userId) => {
    if (!io) return;
    try {
        const sockets = io.sockets.sockets;
        for (const [id, socket] of sockets.entries()) {
            if (socket.user && socket.user._id.toString() === userId.toString()) {
                console.log(`🔌 Disconnecting restricted user socket: ${socket.id}`);
                socket.disconnect(true);
            }
        }
    } catch (err) {
        console.error("Error disconnecting restricted user socket:", err.message);
    }
};
