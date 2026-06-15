# Socket Architecture & Integration Audit Report

This report presents an architectural audit of the **WebSocket / Socket.IO** real-time messaging infrastructure for the **Pumpo-GP Coach Dashboard** notifications module.

---

## 1. Executive Summary
* **Current Status:** **Completely Missing**.
* **Finding:** There is no WebSocket or Socket.IO implementation anywhere in the codebase. Neither [server/package.json](../../server/package.json) nor [client/package.json](../../client/package.json) includes real-time communication libraries (e.g., `socket.io`, `socket.io-client`, `ws`).
* **Root Cause of Apidog Connection Failure:** Apidog cannot connect to `http://localhost:8000` because **no server or process is listening on port 8000**. The Express HTTP backend runs exclusively on port `4000` (or `PORT` environment variable), and it is not configured to initialize or attach any WebSocket or Socket.IO server.

---

## 2. Technical Audit Details

### Socket Technology Used
* **Current Codebase:** **None**.
* **Recommendation:** Use **Socket.IO** (rather than native WebSockets) for rich namespace support, automatic reconnect capabilities, rooms partitioning, and built-in heartbeats.

### Port & Connection Details
* **Expected Client URL:** `http://localhost:8000`
* **Current Config:** Node Express serves HTTP/GraphQL API queries on port `4000` using standard HTTP listener:
  ```javascript
  app.listen(PORT, () => { ... });
  ```
  No Socket.IO server is initialized or bound to port `8000`.

### Namespaces & Rooms Setup
* **Current Codebase:** **None**.
* **Proposed Architecture:**
  * **Namespace:** `/coach`
  * **Rooms Partitioning:** Upon connection and validation, a coach socket should join a private room identifier: `coach_<coachId>` (e.g. `coach_69fcb4d9eda433df451df3fe`). This isolates real-time dashboard notification broadcasts to the specific coach who owns those clients.

### Room Joining Events
* **Target Event:** `join_coach_room`
* **Behavior:** The client emits `join_coach_room` passing `{ coachId }`. The server listens, validates that the connected socket's authenticated user ID matches the requested `coachId`, and joins the socket to the Mongoose-aligned room: `coach_<coachId>`.

### Supported Events Matrix (Proposed)

| Event Name | Direction | Payload | Description |
| :--- | :---: | :--- | :--- |
| `connection` | Client $\rightarrow$ Server | `headers` / `handshake.auth` | Client establishes connection with Bearer JWT token. |
| `join_coach_room` | Client $\rightarrow$ Server | `{ coachId }` | Coach registers connection to join their assigned room. |
| `notification_received` | Server $\rightarrow$ Client | `{ notificationId, type, content, sender }` | Broadcasted to the coach's room when a client triggers an activity. |
| `error` | Server $\rightarrow$ Client | `{ message }` | Transmits authentication or room joining errors. |
| `disconnect` | Client $\rightarrow$ Server | N/A | Clean connection teardown. |

---

## 3. Root Cause Analysis (RCA)

1. **Dependency Deficit:** Neither the client nor the server manifests any references to `socket.io` or `ws` in their package lists, meaning no real-time communication modules have been installed.
2. **Missing Server Hook:** The entry point [index.js](../../server/index.js) creates a standard Express app, applies security middlewares, registers REST routes, and sets up Apollo GraphQL. It does not spawn or attach a WebSocket server.
3. **Missing Port Allocation:** The port `8000` configuration is completely unallocated in the server environment.

---

## 4. Proposed Technical Solution & Fixes

### Step 1: Add Socket.IO Dependencies
Run the install command in the server workspace to add `socket.io`:
```bash
npm install socket.io --workspace=server
```

### Step 2: Create Socket Server Configuration Utility
Create a centralized socket configuration at [server/config/socket.js](../../server/config/socket.js) to isolate initialization, namespaces, authentication middleware, and event handlers:

```javascript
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
            
            // Security verification: Ensure the coach only joins their own room
            if (socket.user._id.toString() !== coachId) {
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
```

### Step 3: Attach Socket.IO to HTTP Server
Modify [server/index.js](../../server/index.js) to run the Socket.IO listener on the unified HTTP server on port `8000` (which is the default `PORT` in `.env`). This avoids any port collision (`EADDRINUSE`) by sharing the port between REST/GraphQL endpoints and Socket.IO handshakes.

```javascript
import { createServer } from 'http';
import { initSocket } from './config/socket.js';

// Inside startServer():
const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}`);
    console.log(`📊 GraphQL Playground: http://localhost:${PORT}/graphql`);
});
```

### Step 4: Emit Notifications to Coach Rooms
Update the notification service inside [notification.service.js](../../server/services/notification.service.js) to trigger WebSocket broadcasts:

```javascript
import { getIO } from "../config/socket.js";

// Inside NotificationService.notifyCoach:
static async notifyCoach(coachId, senderId, type, content) {
    if (!coachId) return null;
    
    const notification = await Notification.create({
        recipientId: coachId,
        senderId,
        type,
        content
    });

    try {
        const io = getIO();
        const roomName = `coach_${coachId}`;
        
        // Broadcast event to specific coach room in /coach namespace
        io.of("/coach").to(roomName).emit("notification_received", {
            _id: notification._id,
            type,
            content,
            senderId,
            createdAt: notification.createdAt
        });
        console.log(`📡 Broadcasted notification to: ${roomName}`);
    } catch (err) {
        console.warn("⚠️ Socket broadcast failed (Socket server might not be running yet):", err.message);
    }
    
    return notification;
}
```

---

## 5. Testing & Verification Instructions Using Apidog

1. **Connection URL:** Set client connection settings in Apidog to:
   * **URL:** `ws://localhost:8000/coach`
   * **Protocol:** `Socket.IO`
2. **Authentication parameters:**
   * Go to Apidog Connection -> Handshake -> `Auth` object or query params.
   * Add a property `token` containing the Bearer JWT token obtained from logging in as a Coach.
3. **Emit Join Room:**
   * Prepare a JSON emit message targeting event `join_coach_room`.
   * Body:
     ```json
     {
       "coachId": "6a2a03c9246e5b3196e39b51"
     }
     ```
   * Submit the emit request. Verify that the server responds with a `room_joined` event.
4. **Trigger Broadcast:**
   * Using another client (or REST endpoint), log a workout for a client assigned to the coach.
   * Verify that Apidog immediately receives a `notification_received` event payload containing the real-time activity details.

---

## 6. Production Recommendations

* **SSL Enforcement:** In production, route WebSocket connections over `wss://` (secure web sockets) through Nginx or load balancer proxies.
* **Sticky Sessions:** If scaling horizontally (e.g. using PM2 cluster mode or Kubernetes pods), configure Redis adapters (`@socket.io/redis-adapter`) to synchronize broadcasts across instances.
* **CORS Whitelist:** Restrict CORS `origin` matches to designated frontend domain values instead of wildcards (`*`).
