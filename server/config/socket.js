import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { User } from "../models/User.model.js";

let io = null;

export const initSocket = (httpServer) => {
    const allowedOrigins = (process.env.CORS_ORIGIN || process.env.CLIENT_URL || '')
        .split(',')
        .map(o => o.trim())
        .filter(Boolean);

    io = new Server(httpServer, {
        cors: {
            origin: allowedOrigins.length === 1 ? allowedOrigins[0] : (allowedOrigins.length > 1 ? allowedOrigins : "*"),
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
        const { _id, username, role } = socket.user;
        console.log(`🔌 Socket connected: ${socket.id} (User: ${username}, Role: ${role})`);

        // Normalize role to lowercase to support case-insensitive check and the "coustomer" typo
        const normalizedRole = role ? role.toLowerCase() : "";
        // All authenticated users join the community feed room for real-time feed updates
        socket.join("community_feed");

        // Join appropriate rooms securely based on user role
        if (normalizedRole === "coach") {
            const coachRoom = `coach_${_id}`;
            socket.join(coachRoom);
            console.log(`👥 Coach ${username} joined rooms: ${coachRoom}, community_feed`);
            socket.emit("room_joined", { room: coachRoom, success: true });
        } else if (normalizedRole === "customer" || normalizedRole === "coustomer") {
            const customerRoom = `customer_${_id}`;
            socket.join(customerRoom);
            console.log(`👥 Customer ${username} joined rooms: ${customerRoom}, community_feed`);
            socket.emit("room_joined", { room: customerRoom, success: true });
        } else if (normalizedRole === "admin") {
            const adminRoom = "admin_global";
            socket.join(adminRoom);

            // Join individual admin room for private notifications
            const privateAdminRoom = `admin_${_id}`;
            socket.join(privateAdminRoom);

            // Also join a personal coach room in case the Admin performs coaching tasks
            const coachRoom = `coach_${_id}`;
            socket.join(coachRoom);
            console.log(`👥 Admin ${username} joined rooms: ${adminRoom}, ${privateAdminRoom}, ${coachRoom}, community_feed`);
            socket.emit("room_joined", { room: adminRoom, success: true });
        }

        socket.on("disconnect", () => {
            console.log(`🔌 Socket disconnected: ${socket.id} (User: ${username})`);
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
