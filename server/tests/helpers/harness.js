import "./env.js";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";

const { createApp } = await import("../../app.js");
const { initSocket } = await import("../../config/socket.js");
const { User } = await import("../../models/User.model.js");
const { Profile } = await import("../../models/Profile.model.js");
const { Subscription } = await import("../../models/Subscription.model.js");

let mongo;
let server;
let baseUrl;
let counter = 0;

/** Starts a temporary database and the real app on a random port. */
export const startTestServer = async () => {
    mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(mongo.getUri("pumpo_test"));
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
    await new Promise((resolve) => {
        server = createApp().listen(0, "127.0.0.1", resolve);
        initSocket(server);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
};

export const stopTestServer = async () => {
    server?.closeAllConnections();
    await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
    await mongoose.disconnect();
    await mongo?.stop();
};

/** Sends a request and returns the status, parsed body and raw text. */
export const request = async (method, path, { token, body, headers } = {}) => {
    const res = await fetch(baseUrl + path, {
        method,
        headers: {
            ...(body !== undefined && { "Content-Type": "application/json" }),
            ...(token && { Authorization: `Bearer ${token}` }),
            ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: res.status, body: json, text };
};

export const PASSWORD = "Passw0rd!test";

/** Creates a verified user with a profile and returns it with a login token. */
export const createUser = async (role = "Customer", { profile = {}, ...overrides } = {}) => {
    const name = `${role.toLowerCase()}${++counter}`;
    const user = await User.create({
        username: name,
        email: `${name}@example.com`,
        password: PASSWORD,
        role,
        isEmailVerified: true,
        ...overrides,
    });
    await Profile.create({ userId: user._id, fullName: `Test ${name}`, ...profile });
    return { user, id: user._id.toString(), token: user.generateAccessToken() };
};

const DAY = 24 * 60 * 60 * 1000;

/** Creates a client in one state: waiting, active or expired. */
export const createClient = async (coach, state = "active") => {
    const client = await createUser("Customer");
    if (state !== "waiting") await subscribe(client, state === "active" ? 30 : -1);
    return client;
};

/** Gives the client a subscription that ends after this many days (negative: it already ended). */
export const subscribe = (client, endsInDays, overrides = {}) => Subscription.findOneAndUpdate(
    { customerId: client.user._id },
    { startDate: new Date(Date.now() - 30 * DAY), endDate: new Date(Date.now() + endsInDays * DAY), packageTitle: "Test package", ...overrides },
    { upsert: true, new: true }
);

/** Uploads three small photos. Pass front, side or back to send another file there, or null to leave it out. */
export const uploadPhotos = async (user, files = {}) => {
    const form = new FormData();
    for (const side of ["front", "side", "back"]) {
        const file = files[side] === undefined ? new Blob([`${side} image`], { type: "image/jpeg" }) : files[side];
        if (file) form.append(side, file, `${side}.jpg`);
    }
    const res = await fetch(`${baseUrl}/progress`, { method: "POST", headers: { Authorization: `Bearer ${user.token}` }, body: form });
    const text = await res.text();
    return { status: res.status, body: JSON.parse(text), text };
};
