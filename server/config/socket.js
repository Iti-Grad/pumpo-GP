import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { User } from "../models/User.model.js";

let io = null;

export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "*",
            methods: ["GET", "POST", "PATCH", "DELETE"],
            credentials: true
        }
    });

    const coachNamespace = io.of("/coach");

    // Socket JWT Authentication Middleware
    coachNamespace.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace("Bearer ", "");
            
            if (!token) {
                return next(new Error("Authentication error: Token missing"));
            }

            const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
            const user = await User.findById(decoded?._id);

            if (!user || user.role !== "Coach") {
                return next(new Error("Authentication error: Unauthorized role"));
            }

            socket.user = user;
            next();
        } catch (err) {
            return next(new Error("Authentication error: Invalid Token"));
        }
    });

    // Connection handlers
    coachNamespace.on("connection", (socket) => {
        console.log(`🔌 Coach socket connected: ${socket.id} (User: ${socket.user.username})`);

        socket.on("join_coach_room", (data) => {
            const { coachId } = data;
            
            if (!coachId) {
                return socket.emit("error", { message: "Coach ID is required to join room" });
            }

            // Security verification: Ensure the coach only joins their own room
            if (socket.user._id.toString() !== coachId.toString()) {
                return socket.emit("error", { message: "Access denied to requested coach room" });
            }

            const roomName = `coach_${coachId}`;
            socket.join(roomName);
            console.log(`👥 Coach ${socket.user.username} joined room: ${roomName}`);
            
            socket.emit("room_joined", { room: roomName, success: true });
        });

        socket.on("disconnect", () => {
            console.log(`🔌 Coach socket disconnected: ${socket.id}`);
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
