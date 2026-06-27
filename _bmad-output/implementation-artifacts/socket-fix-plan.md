# Socket.IO Implementation Fix Plan

This document outlines the step-by-step technical implementation tasks required to establish a Socket.IO real-time notification engine for the **Coach Dashboard**.

---

## Step-by-Step Implementation Roadmap

### 🟥 Task 1: Install Socket.IO Package (High Priority)
* **Goal:** Register the necessary real-time socket modules on the backend.
* **Command:** Run the command in the server package:
  ```bash
  npm install socket.io --workspace=server
  ```

---

### 🟥 Task 2: Implement Socket configuration utility (High Priority)
* **Goal:** Create a clean wrapper to initialize the Socket.IO instance and define authentication rules.
* **Action:**
  * Create [socket.js](../../server/config/socket.js) inside the config directory.
  * Implement the token authentication handshake middleware checking for valid JWT signatures.
  * Listen to the `connection` event under the `/coach` namespace.
  * Listen to the `join_coach_room` client event and associate socket connections to their target `coach_<coachId>` rooms.

---

### 🟥 Task 3: Unify and Mount Socket HTTP Server (High Priority)
* **Goal:** Listen on PORT (`8000` from `.env`) to serve both Express HTTP/GraphQL routes and Socket.IO connection endpoints.
* **Action:**
  * Update [index.js](../../server/index.js) to import `initSocket` and `createServer` from the Node `http` library.
  * Wrap the Express `app` in a unified HTTP server:
    ```javascript
    const httpServer = createServer(app);
    initSocket(httpServer);
    ```
  * Replace the standalone `app.listen()` call with the new `httpServer.listen()` listening on port `PORT` (`8000` from `.env`):
    ```javascript
    httpServer.listen(PORT, () => {
        console.log(`🚀 Server ready at http://localhost:${PORT}`);
    });
    ```

---

### 🟨 Task 4: Connect Real-Time Broadcaster to Notification Service (Medium Priority)
* **Goal:** Trigger live notification events whenever client activity updates are stored.
* **Action:**
  * Modify [notification.service.js](../../server/services/notification.service.js) to import the active socket instance using `getIO()`.
  * Inside `notifyCoach()`, trigger a broadcast emission payload to `coach_<coachId>` via:
    ```javascript
    io.of("/coach").to(`coach_${coachId}`).emit("notification_received", data);
    ```

---

### 🟦 Task 5: Testing & Verification (Low Priority)
* **Goal:** Confirm connections and events function securely.
* **Action:**
  * Open Apidog and target `ws://localhost:8000/coach` (Socket.IO protocol).
  * Configure authentication headers/handshake tokens using a seeded coach email.
  * Emit the `join_coach_room` payload.
  * Submit a mock workout log for a customer assigned to the coach and verify the `notification_received` event fires with all matching parameters.
