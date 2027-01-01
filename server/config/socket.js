import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { User } from "../models/User.model.js";

let io = null;

/** The private channel of one person: every window they have open joins it. */
export const roomOf = (userId) => `user_${userId}`;

export const initSocket = (httpServer) => {
    const allowedOrigins = (process.env.CORS_ORIGIN || process.env.CLIENT_URL || '')
        .split(',')
        .map(o => o.trim())
        .filter(Boolean);

    io = new Server(httpServer, {
        cors: {
            origin: allowedOrigins.includes('*') ? true : allowedOrigins,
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

            if (!user || user.isTokenRevoked(decoded)) {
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
        socket.join(roomOf(socket.user._id));
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};

export const disconnectUser = (userId) => {
    if (!io) return;
    try {
        const sockets = io.sockets.sockets; // Map of socketId -> Socket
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
