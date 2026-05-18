import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL || "*",
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        console.log(`🔌 [Socket Debug] New client connected: ${socket.id}`);

        // Coaches join a room based on their ID
        socket.on("join_coach_room", (coachId) => {
            console.log(`📡 [Socket Debug] Received join_coach_room for ID: ${coachId}`);
            socket.join(`coach_${coachId}`);
            console.log(`👤 [Socket Debug] Coach ${coachId} successfully joined room: coach_${coachId}`);
        });

        socket.on("disconnect", (reason) => {
            console.log(`❌ [Socket Debug] Client disconnected. Reason: ${reason}`);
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

/**
 * @description Emit a notification to a specific coach
 * @param {string} coachId 
 * @param {object} notification 
 */
export const emitToCoach = (coachId, notification) => {
    if (io) {
        io.to(`coach_${coachId}`).emit("new_notification", notification);
        console.log(`📡 Emitted socket notification to coach_${coachId}`);
    }
};
