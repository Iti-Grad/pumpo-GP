import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createClient, createUser, request, startTestServer, stopTestServer } from "./helpers/harness.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";

let coach, client, otherClient;

before(async () => {
    await startTestServer();
    coach = await createUser("Coach");
    client = await createClient(coach);
    otherClient = await createClient(coach);
});
after(stopTestServer);

describe("workout logs", () => {
    test("a client can add and edit their own log", async () => {
        const created = await request("POST", "/workout/logs", {
            token: client.token,
            body: { exercises: [{ exerciseName: "Squat", sets: 3, reps: 8, weight: 60 }], overallNotes: "Good" },
        });
        assert.equal(created.status, 201);
        assert.equal(created.body.data.userId, client.id);
        const edited = await request("PATCH", `/workout/logs/${created.body.data._id}`, {
            token: client.token,
            body: { exercises: [{ exerciseName: "Squat", sets: 4, reps: 8, weight: 65 }], overallNotes: "Better" },
        });
        assert.equal(edited.status, 200);
        assert.equal(edited.body.data.exercises[0].sets, 4);
        assert.equal(edited.body.data.overallNotes, "Better");
    });

    test("a client cannot change the owner or review status", async () => {
        const log = await WorkoutLog.create({ userId: client.id, exercises: [] });
        const res = await request("PATCH", `/workout/logs/${log._id}`, {
            token: client.token,
            body: { userId: otherClient.id, status: "reviewed", overallNotes: "kept" },
        });
        assert.equal(res.status, 200);
        const saved = await WorkoutLog.findById(log._id);
        assert.equal(saved.userId.toString(), client.id);
        assert.equal(saved.status, "pending");
        assert.equal(saved.overallNotes, "kept");
    });

    test("negative weights are refused", async () => {
        const res = await request("POST", "/workout/logs", {
            token: client.token, body: { exercises: [{ exerciseName: "Squat", weight: -10 }] },
        });
        assert.equal(res.status, 400);
    });

    test("another client cannot read, edit or delete the log", async () => {
        const log = await WorkoutLog.create({ userId: client.id, exercises: [] });
        for (const method of ["GET", "PATCH", "DELETE"]) {
            const res = await request(method, `/workout/logs/${log._id}`, {
                token: otherClient.token, ...(method === "PATCH" && { body: { overallNotes: "x" } }),
            });
            assert.equal(res.status, 403, method);
        }
    });

    test("editing or deleting without an ID changes nothing", async () => {
        const count = await WorkoutLog.countDocuments();
        const patch = await request("PATCH", "/workout/logs", { token: client.token, body: { overallNotes: "no id" } });
        const remove = await request("DELETE", "/workout/logs", { token: client.token });
        assert.ok([400, 404].includes(patch.status), `PATCH returned ${patch.status}`);
        assert.ok([400, 404].includes(remove.status), `DELETE returned ${remove.status}`);
        assert.equal(await WorkoutLog.countDocuments(), count);
        assert.equal(await WorkoutLog.countDocuments({ overallNotes: "no id" }), 0);
    });

    test("the coach can correct a client's log using empty values", async () => {
        const log = await WorkoutLog.create({ userId: client.id, exercises: [] });
        const res = await request("PATCH", `/workout/logs/${log._id}`, {
            token: coach.token,
            body: { exercises: [{ exerciseName: "Plank", notes: "", sets: 3, reps: null, weight: null }] },
        });
        assert.equal(res.status, 200);
    });
});

describe("nutrition logs", () => {
    test("quick water entry and meal entry both work", async () => {
        const water = await request("POST", "/nutrition/logs", {
            token: client.token, body: { meals: [], totalDailyCalories: 0, water: 0.25 },
        });
        assert.equal(water.status, 201);
        assert.equal(water.body.data.water, 0.25);
        const meal = await request("POST", "/nutrition/logs", {
            token: client.token,
            body: { meals: [{ mealName: "Lunch", calories: 500, protein: 40, carbs: 50, fat: 10 }], totalDailyCalories: 500 },
        });
        assert.equal(meal.status, 201);
    });

    test("a client cannot review their own log or move it", async () => {
        const created = await request("POST", "/nutrition/logs", {
            token: client.token, body: { meals: [], water: 1, status: "reviewed" },
        });
        assert.equal(created.status, 201);
        assert.equal(created.body.data.status, "pending");
        await request("PATCH", `/nutrition/logs/${created.body.data._id}`, {
            token: client.token, body: { userId: otherClient.id, status: "reviewed", water: 2 },
        });
        const saved = await NutritionLog.findById(created.body.data._id);
        assert.equal(saved.userId.toString(), client.id);
        assert.equal(saved.status, "pending");
        assert.equal(saved.water, 2);
    });
});

describe("check-ins", () => {
    const makeCheckIn = (week) => CheckIn.create({
        userId: client.id, weekStartDate: new Date(Date.UTC(2026, 0, 5 + week * 7)), weight: 80, energyLevel: 7,
    });

    test("owner and week cannot be changed, and weight is checked", async () => {
        const checkIn = await makeCheckIn(0);
        const bad = await request("PATCH", `/checkin/${checkIn._id}`, { token: client.token, body: { weight: -5 } });
        assert.equal(bad.status, 400);
        const res = await request("PATCH", `/checkin/${checkIn._id}`, {
            token: client.token,
            body: { userId: otherClient.id, weekStartDate: "2020-01-06", weight: 79 },
        });
        assert.equal(res.status, 200);
        const saved = await CheckIn.findById(checkIn._id);
        assert.equal(saved.userId.toString(), client.id);
        assert.equal(saved.weekStartDate.getTime(), checkIn.weekStartDate.getTime());
        assert.equal(saved.weight, 79);
    });

    test("another client's photos cannot be attached", async () => {
        const url = "https://example.test/private.jpg";
        const photo = await ProgressPhoto.create({ userId: otherClient.id, frontImage: url, sideImage: url, backImage: url });
        const checkIn = await makeCheckIn(1);
        const edit = await request("PATCH", `/checkin/${checkIn._id}`, {
            token: client.token, body: { progressPhotoId: photo._id.toString() },
        });
        assert.equal(edit.status, 403);
        const create = await request("POST", "/checkin", {
            token: client.token, body: { weight: 80, energyLevel: 7, progressPhotoId: photo._id.toString() },
        });
        assert.equal(create.status, 403);
    });
});

describe("scores and notifications", () => {
    test("only the coach can score, and the score stays with its client", async () => {
        const body = { userId: client.id, weekStartDate: "2026-01-05", workoutAdherence: 80, nutritionAdherence: 60 };
        assert.equal((await request("POST", "/scores", { token: client.token, body })).status, 403);
        assert.equal((await request("POST", "/scores/generate-feedback", { token: client.token, body })).status, 403);
        const created = await request("POST", "/scores", { token: coach.token, body });
        assert.equal(created.status, 201);
        assert.equal(created.body.data.adherenceScore, 70);
        const edited = await request("PATCH", `/scores/${created.body.data._id}`, {
            token: coach.token, body: { workoutAdherence: 100, userId: otherClient.id },
        });
        assert.equal(edited.status, 200);
        const saved = await AdherenceScore.findById(created.body.data._id);
        assert.equal(saved.userId.toString(), client.id);
        assert.equal(saved.adherenceScore, 80);
    });

    test("the test notification endpoint is gone", async () => {
        const res = await request("GET", "/notifications/test_notify_diff_addmins", { token: client.token });
        assert.equal(res.status, 404);
    });
});
