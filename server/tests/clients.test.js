import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import {
    PASSWORD, createClient, createUser, request, startTestServer, stopTestServer, subscribe,
} from "./helpers/harness.js";
import { ClientService } from "../services/client.service.js";
import { CoachAccountService } from "../services/coachAccount.service.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { KnowledgeBase } from "../models/RAG.model.js";
import { Notification } from "../models/Notification.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { PlanAdjustment } from "../models/PlanAdjustment.model.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { Subscription } from "../models/Subscription.model.js";
import { User } from "../models/User.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";

let coach, active, expired, waiting;
const STATES = ["waiting", "active", "expired"];
const byState = () => ({ waiting, active, expired });

before(async () => {
    await startTestServer();
    coach = await createUser("Coach");
    active = await createClient(coach, "active");
    expired = await createClient(coach, "expired");
    waiting = await createClient(coach, "waiting");
});
after(stopTestServer);

const url = "https://example.test/photo.jpg";
const photos = { frontImage: url, sideImage: url, backImage: url };
const dates = { startDate: new Date().toISOString(), endDate: new Date(Date.now() + 28 * 864e5).toISOString() };
const workoutPlan = (customerId) => ({ customerId, title: "Strength block", ...dates, exercises: [{ exerciseName: "Squat" }] });
const records = async (client) => {
    const userId = client.id;
    return {
        "/workout/logs": await WorkoutLog.create({ userId, exercises: [] }),
        "/nutrition/logs": await NutritionLog.create({ userId, meals: [] }),
        "/checkin": await CheckIn.create({ userId, weekStartDate: new Date(Math.random() * 1e12), weight: 80, energyLevel: 7 }),
        "/workout/plans": await WorkoutPlan.create(workoutPlan(userId)),
        "/progress": await ProgressPhoto.create({ userId, ...photos }),
    };
};

describe("one coach", () => {
    test("the database refuses a second coach", async () => {
        await assert.rejects(createUser("Coach"), { code: 11000 });
    });

    test("the coach account is created once, with a link for choosing the password", async () => {
        await assert.rejects(CoachAccountService.create({ email: "second@example.com", fullName: "Second" }), /only one/);
        const existing = await User.findById(coach.id);
        const { user, link } = await CoachAccountService.create({ email: existing.email, fullName: "Ignored" });
        assert.equal(user._id.toString(), coach.id);
        const token = new URL(link).searchParams.get("token");
        const reset = await request("POST", "/auth/reset-password", { body: { token, password: PASSWORD } });
        assert.equal(reset.status, 200, reset.text);
        coach.token = (await User.findById(coach.id)).generateAccessToken();
        const login = await request("POST", "/auth/login", { body: { email: existing.email, password: PASSWORD } });
        assert.equal(login.status, 200);
        assert.equal(login.body.data.user.role, "Coach");
    });
});

describe("client state", () => {
    test("it follows the subscription dates, not the stored status", async () => {
        for (const state of STATES) {
            assert.equal((await ClientService.getSubscription(byState()[state].id)).state, state);
        }
    });

    test("cancelled and refunded subscriptions do not count, and a current one beats an old one", async () => {
        const client = await createClient(coach, "waiting");
        await subscribe(client, coach, 60, { status: "cancelled" });
        await subscribe(client, coach, 90, { status: "refunded" });
        assert.equal((await ClientService.getSubscription(client.id)).state, "expired");
        const current = await subscribe(client, coach, 5);
        const now = await ClientService.getSubscription(client.id);
        assert.equal(now.state, "active");
        assert.equal(now.endsAt.getTime(), current.endDate.getTime());
        await Subscription.deleteMany({ customerId: client.id });
        await User.deleteOne({ _id: client.id });
    });

    test("a client sees their state and coach after login and in their profile", async () => {
        const user = await User.findById(expired.id);
        const login = await request("POST", "/auth/login", { body: { email: user.email, password: PASSWORD } });
        assert.equal(login.body.data.user.subscription.state, "expired");
        for (const state of STATES) {
            const { token } = byState()[state];
            const profile = await request("GET", "/users/profile", { token });
            assert.equal(profile.body.data.subscription.state, state);
            assert.equal(profile.body.data.coachId, coach.id);
            assert.equal(profile.body.data.password, undefined);
            const current = await request("GET", "/auth/current-user", { token });
            assert.equal(current.body.data.user.subscription.state, state);
            const edited = await request("PATCH", "/users/update-profile", { token, body: { fitnessGoal: "Run 5 km" } });
            assert.equal(edited.status, 200, edited.text);
            assert.equal(edited.body.data.subscription.state, state);
        }
    });
});

describe("what a client may do in each state", () => {
    const creations = [
        ["/workout/logs", { exercises: [] }],
        ["/nutrition/logs", { meals: [], water: 1 }],
        ["/checkin", { weight: 80, energyLevel: 7 }],
        ["/progress", photos],
    ];

    test("everyone keeps reading their own records", async () => {
        for (const state of STATES) {
            const client = byState()[state];
            for (const [path, record] of Object.entries(await records(client))) {
                const list = await request("GET", path, { token: client.token });
                assert.equal(list.status, 200, `${state} ${path}`);
                assert.ok(list.text.includes(record._id.toString()), `${state} ${path} lists the record`);
                assert.equal((await request("GET", `${path}/${record._id}`, { token: client.token })).status, 200, `${state} ${path}/:id`);
            }
        }
    });

    test("only an active client can add records", async () => {
        for (const [path, body] of creations) {
            assert.equal((await request("POST", path, { token: active.token, body })).status, 201, path);
            for (const state of ["waiting", "expired"]) {
                const res = await request("POST", path, { token: byState()[state].token, body });
                assert.equal(res.status, 403, `${state} ${path}`);
                assert.deepEqual(res.body.errors, [{ code: "SUBSCRIPTION_REQUIRED", state }]);
            }
        }
    });

    test("only an active client can edit and delete records", async () => {
        const edits = { "/workout/logs": { overallNotes: "x" }, "/nutrition/logs": { water: 2 }, "/checkin": { weight: 79 } };
        for (const state of STATES) {
            const client = byState()[state];
            const own = await records(client);
            const expected = state === "active" ? 200 : 403;
            for (const [path, body] of Object.entries(edits)) {
                const target = `${path}/${own[path]._id}`;
                assert.equal((await request("PATCH", target, { token: client.token, body })).status, expected, `PATCH ${state} ${path}`);
                assert.equal((await request("DELETE", target, { token: client.token })).status, expected, `DELETE ${state} ${path}`);
            }
        }
    });

    test("a client can always delete their own photos, but not another client's", async () => {
        const photo = (await records(expired))["/progress"];
        assert.equal((await request("DELETE", `/progress/${photo._id}`, { token: active.token })).status, 403);
        assert.equal((await request("DELETE", `/progress/${photo._id}`, { token: expired.token })).status, 200);
    });

    test("a client cannot reach another client's records or the coach's routes", async () => {
        for (const [path, record] of Object.entries(await records(expired))) {
            assert.equal((await request("GET", `${path}/${record._id}`, { token: active.token })).status, 403, path);
            const list = await request("GET", `${path}?userId=${expired.id}`, { token: active.token });
            assert.ok(!list.text.includes(record._id.toString()), `${path}?userId= shows only own records`);
        }
        for (const path of ["/coach/my-customers", "/coach/client-counts", `/coach/customer-details/${expired.id}`, "/coach/logs"]) {
            assert.equal((await request("GET", path, { token: active.token })).status, 403, path);
        }
        const block = await request("PATCH", `/coach/clients/${expired.id}/block`, { token: active.token, body: { blocked: true } });
        assert.equal(block.status, 403);
    });

    test("the knowledge library opens with the first subscription", async () => {
        const item = await KnowledgeBase.create({ title: "Protein guide", fileUrl: url, category: "Nutrition" });
        for (const [state, allowed] of [["waiting", false], ["active", true], ["expired", true]]) {
            const { token } = byState()[state];
            assert.equal((await request("GET", "/knowledge", { token })).body.data.length, allowed ? 1 : 0, state);
            assert.equal((await request("GET", `/knowledge/${item._id}`, { token })).status, allowed ? 200 : 403, state);
        }
    });
});

describe("what the coach may do", () => {
    test("the coach reads every client in every state", async () => {
        for (const state of STATES) {
            const client = byState()[state];
            for (const [path, record] of Object.entries(await records(client))) {
                assert.equal((await request("GET", `${path}/${record._id}`, { token: coach.token })).status, 200, `${state} ${path}`);
                const list = await request("GET", `${path}?userId=${client.id}`, { token: coach.token });
                assert.ok(list.text.includes(record._id.toString()), `${state} ${path} list`);
            }
            for (const page of ["customer-details", "customer-logs", "customer-progress"]) {
                assert.equal((await request("GET", `/coach/${page}/${client.id}`, { token: coach.token })).status, 200, `${state} ${page}`);
            }
        }
    });

    test("new plans, client logs and AI need an active client", async () => {
        const post = (path, body) => request("POST", path, { token: coach.token, body });
        assert.equal((await post("/workout/plans", workoutPlan(active.id))).status, 201);
        assert.equal((await post("/workout/logs", { userId: active.id, exercises: [] })).status, 201);
        for (const client of [waiting, expired]) {
            for (const [path, body] of [
                ["/workout/plans", workoutPlan(client.id)],
                ["/nutrition/plans", { customerId: client.id, title: "Cutting plan", targetCalories: 2000, meals: [], ...dates }],
                ["/workout/logs", { userId: client.id, exercises: [] }],
                ["/scores/generate-feedback", { userId: client.id, weekStartDate: dates.startDate }],
            ]) {
                const res = await post(path, body);
                assert.equal(res.status, 403, path);
                assert.equal(res.body.errors[0].code, "CLIENT_NOT_ACTIVE");
            }
        }
        assert.equal((await post("/workout/logs", { exercises: [] })).status, 400, "the client must be named");
        assert.equal((await post("/workout/plans", workoutPlan(coach.id))).status, 404, "the coach is not a client");
    });

    test("the list can be filtered by state and searched", async () => {
        const list = async (query) => (await request("GET", `/coach/my-customers?${query}`, { token: coach.token })).body.data;
        for (const state of STATES) {
            const { docs } = await list(`status=${state}`);
            assert.deepEqual(docs.map((c) => c._id), [byState()[state].id], state);
            assert.equal(docs[0].subscription.state, state);
            assert.equal(docs[0].password, undefined);
        }
        assert.equal((await list("")).totalDocs, 3);
        assert.equal((await list("search=(")).totalDocs, 0, "special characters are plain text");
        const { username } = await User.findById(expired.id);
        assert.deepEqual((await list(`search=${username}`)).docs.map((c) => c._id), [expired.id]);
        assert.deepEqual((await list(`search=${username}&status=active`)).docs, []);
        assert.equal((await request("GET", "/coach/my-customers?status=other", { token: coach.token })).status, 400);
        const summary = await request("GET", "/coach/dashboard-summary", { token: coach.token });
        assert.deepEqual(summary.body.data.clientCounts, { waiting: 1, active: 1, expired: 1, blocked: 0 });
        assert.equal(summary.body.data.totalCustomers, 1);
    });

    test("blocking ends the client's access at once and keeps the subscription", async () => {
        const client = await createClient(coach, "active");
        const { email } = await User.findById(client.id);
        const login = () => request("POST", "/auth/login", { body: { email, password: PASSWORD } });
        const block = (blocked) => request("PATCH", `/coach/clients/${client.id}/block`, { token: coach.token, body: { blocked } });
        const { accessToken } = (await login()).body.data;

        const blocked = await block(true);
        assert.equal(blocked.status, 200);
        assert.equal(blocked.body.data.isRestricted, true);
        assert.equal((await request("GET", "/users/profile", { token: accessToken })).status, 401);
        assert.equal((await login()).status, 403);
        const list = await request("GET", "/coach/my-customers?status=blocked", { token: coach.token });
        assert.deepEqual(list.body.data.docs.map((c) => c._id), [client.id]);

        const open = await block(false);
        assert.equal(open.body.data.subscription.state, "active");
        assert.equal((await login()).status, 200);
        assert.equal((await request("PATCH", `/coach/clients/${coach.id}/block`, { token: coach.token, body: { blocked: true } })).status, 404);
        await Subscription.deleteMany({ customerId: client.id });
        await User.deleteOne({ _id: client.id });
    });

    test("the coach is told when a new client has confirmed their email", async () => {
        const { createHash } = await import("node:crypto");
        const client = await createUser("Customer", {
            isEmailVerified: false,
            emailVerificationToken: createHash("sha256").update("new-client").digest("hex"),
            emailVerificationExpiry: new Date(Date.now() + 1000 * 60),
        });
        const res = await request("POST", "/auth/verify-email", { body: { token: "new-client" } });
        assert.equal(res.status, 200, res.text);
        const told = await Notification.findOne({ recipientId: coach.id, type: "USER_REGISTERED" });
        assert.equal(told.senderId.toString(), client.id);
    });
});

test("AI suggestions are only for the coach", async () => {
    const proposal = await PlanAdjustment.collection.insertOne({ userId: expired.user._id, status: "pending" });
    const decide = (action, token) => request("POST", `/plan-adjustments/${proposal.insertedId}/${action}`, { token, body: {} });
    for (const action of ["approve", "reject"]) {
        assert.equal((await decide(action, expired.token)).status, 403, action);
    }
    const late = await decide("approve", coach.token);
    assert.equal(late.status, 403, "a new plan needs an active client");
    assert.equal(late.body.errors[0].code, "CLIENT_NOT_ACTIVE");
});

describe("the admin panel until it is retired", () => {
    test("it shows states, and assigning or cancelling a subscription changes them", async () => {
        const admin = await createUser("Admin");
        const client = await createClient(coach, "waiting");
        const call = (method, path, body) => request(method, `/admin${path}`, { token: admin.token, body });
        const state = async () => (await ClientService.getSubscription(client.id)).state;

        assert.equal((await call("POST", "/subscriptions/assign", { customerId: client.id, coachId: coach.id })).status, 201);
        assert.equal(await state(), "active");
        const users = await call("GET", "/users?role=Customer&limit=100");
        const coachOf = (id) => users.body.data.docs.find((u) => u._id === id).coachId;
        assert.equal(coachOf(client.id)._id, coach.id);
        assert.equal(coachOf(waiting.id), null);
        const details = await call("GET", `/users/${client.id}`);
        assert.equal(details.body.data.subscription.state, "active");
        const coaches = await call("GET", "/coaches");
        assert.equal(coaches.body.data.docs[0].clientCount, 2);
        assert.equal((await call("GET", `/coaches/${coach.id}`)).body.data.clientCount, 2);

        assert.equal((await call("POST", "/subscriptions/cancel", { customerId: client.id })).status, 200);
        assert.equal(await state(), "expired");

        const { username } = await User.findById(client.id);
        const erased = await call("DELETE", `/users/${client.id}`, { confirm: username });
        assert.equal(erased.status, 200, erased.text);
        assert.equal(await Subscription.countDocuments({ customerId: client.id }), 0);
    });
});
