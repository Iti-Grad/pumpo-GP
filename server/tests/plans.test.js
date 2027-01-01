import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { createClient, createUser, request, startTestServer, stopTestServer } from "./helpers/harness.js";
import { Exercise } from "../models/Exercise.model.js";
import { Notification } from "../models/Notification.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { PlanAdjustment } from "../models/PlanAdjustment.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";

let coach, client, other;

before(async () => {
    await startTestServer();
    coach = await createUser("Coach");
});
after(stopTestServer);
beforeEach(async () => {
    [client, other] = [await createClient(coach), await createClient(coach)];
});

const squat = { exerciseName: "Squat", day: "Monday", sets: 3, reps: "8-10", targetWeight: 80, rpe: 8 };
const as = (user) => (method, path, body) => request(method, path, { token: user.token, body });
const byCoach = (...args) => as(coach)(...args);

const saveDraft = async (customerId, body = {}) => {
    const res = await byCoach("PUT", "/workout/plans/draft", { customerId, title: "Strength", exercises: [squat], ...body });
    assert.equal(res.status, 200, res.text);
    return res.body.data;
};
const publish = (plan, body = {}, kind = "workout") => byCoach("POST", `/${kind}/plans/${plan._id}/publish`, body);
const publishNew = async (customerId, body) => (await publish(await saveDraft(customerId, body))).body.data;

describe("drafts", () => {
    test("a client has one draft, and saving replaces its content", async () => {
        const first = await saveDraft(client.id);
        const second = await saveDraft(client.id, { title: "Changed", exercises: [] });
        assert.equal(second._id, first._id);
        assert.equal(second.title, "Changed");
        assert.equal(second.exercises.length, 0);
    });

    test("two first saves at once make one draft", async () => {
        await Promise.all([saveDraft(client.id), saveDraft(client.id), saveDraft(client.id)]);
        assert.equal(await WorkoutPlan.countDocuments({ customerId: client.id }), 1);
    });

    test("the client cannot see a draft in any way, and the coach can", async () => {
        const draft = await saveDraft(client.id);
        for (const query of ["", "?status=draft", `?userId=${client.id}`]) {
            assert.equal((await as(client)("GET", `/workout/plans${query}`)).body.data.docs.length, 0, query);
        }
        assert.equal((await as(client)("GET", `/workout/plans/${draft._id}`)).status, 404);
        assert.equal((await byCoach("GET", `/workout/plans?userId=${client.id}`)).body.data.docs[0]._id, draft._id);
    });

    test("a draft can be prepared for a waiting client, but not published", async () => {
        const waiting = await createClient(coach, "waiting");
        const res = await publish(await saveDraft(waiting.id));
        assert.equal(res.status, 403);
        assert.equal(res.body.errors[0].code, "CLIENT_NOT_ACTIVE");
        assert.equal((await byCoach("PUT", "/workout/plans/draft", { customerId: coach.id, title: "Mine" })).status, 404, "the coach is not a client");
    });

    test("only a draft can be deleted", async () => {
        const plan = await publishNew(client.id);
        assert.equal((await byCoach("DELETE", `/workout/plans/${plan._id}`)).status, 409);
        const draft = await saveDraft(client.id);
        assert.equal((await byCoach("DELETE", `/workout/plans/${draft._id}`)).status, 200);
        assert.equal((await WorkoutPlan.find({ customerId: client.id })).length, 1);
    });
});

describe("publishing", () => {
    test("the client gets the plan and a notification, and the old plan goes to the history", async () => {
        const first = await publishNew(client.id);
        assert.equal(first.version, 1);
        const second = await publishNew(client.id, { title: "Second" });
        assert.equal(second.version, 2);

        const { docs } = (await as(client)("GET", "/workout/plans")).body.data;
        assert.deepEqual(docs.map((p) => [p.title, p.status]), [["Second", "active"], ["Strength", "archived"]]);
        assert.equal(docs[0].exercises[0].rpe, 8);
        assert.equal(await Notification.countDocuments({ recipientId: client.id, type: "WORKOUT_PLAN_ASSIGNED" }), 2);
    });

    test("the chosen weeks set the end date", async () => {
        const plan = (await publish(await saveDraft(client.id), { weeks: 6 })).body.data;
        assert.equal(new Date(plan.endDate) - new Date(plan.startDate), 6 * 7 * 864e5);
        assert.equal((await publish(await saveDraft(client.id), { weeks: 0 })).status, 400);
    });

    test("several taps publish once", async () => {
        const draft = await saveDraft(client.id);
        const results = await Promise.all([publish(draft), publish(draft), publish(draft)]);
        assert.deepEqual(results.map((r) => r.status), [200, 200, 200]);
        assert.equal(await WorkoutPlan.countDocuments({ customerId: client.id }), 1);
        assert.equal(await Notification.countDocuments({ recipientId: client.id, type: "WORKOUT_PLAN_ASSIGNED" }), 1);
    });

    test("a new draft does not touch the published plan", async () => {
        const plan = await publishNew(client.id);
        await saveDraft(client.id, { title: "Next", exercises: [] });
        const seen = (await as(client)("GET", `/workout/plans/${plan._id}`)).body.data;
        assert.equal(seen.title, "Strength");
        assert.equal(seen.exercises.length, 1);
        assert.equal((await byCoach("PATCH", `/workout/plans/${plan._id}`, { title: "Changed" })).status, 404, "no way to edit it");
    });

    test("an empty plan cannot be published, and the current one stays", async () => {
        await publishNew(client.id);
        const res = await publish(await saveDraft(client.id, { exercises: [] }));
        assert.equal(res.status, 400);
        assert.equal(res.body.errors[0].code, "PLAN_EMPTY");
        assert.equal(await WorkoutPlan.countDocuments({ customerId: client.id, status: "active" }), 1);
    });

    test("the coach can withdraw a plan, and the client keeps it in the history", async () => {
        const plan = await publishNew(client.id);
        assert.equal((await byCoach("POST", `/workout/plans/${plan._id}/withdraw`)).status, 200);
        assert.equal((await byCoach("POST", `/workout/plans/${plan._id}/withdraw`)).status, 409);
        assert.equal((await publish(plan)).status, 409, "history is not published again");
        const { docs } = (await as(client)("GET", "/workout/plans")).body.data;
        assert.equal(docs[0].status, "archived");
        assert.equal((await publishNew(client.id)).version, 2);
    });

    test("nutrition plans work the same way and need a calorie target", async () => {
        const save = async (body) => (await byCoach("PUT", "/nutrition/plans/draft", { customerId: client.id, title: "Cut", ...body })).body.data;
        assert.equal((await publish(await save({}), {}, "nutrition")).status, 400);
        const meals = [{ mealName: "Lunch", foods: ["Rice"], calories: 600, protein: 40 }];
        const plan = (await publish(await save({ targetCalories: 2000, meals }), {}, "nutrition")).body.data;
        assert.equal(plan.status, "active");
        assert.equal(plan.meals[0].protein, 40);
        assert.equal((await byCoach("PUT", "/nutrition/plans/draft", { customerId: client.id, title: "Cut", targetCalories: -1 })).status, 400);
    });
});

describe("who can do what", () => {
    test("a client cannot write plans or read another client's", async () => {
        const plan = await publishNew(client.id);
        const tries = [
            ["PUT", "/workout/plans/draft", { customerId: client.id, title: "Mine" }],
            ["POST", `/workout/plans/${plan._id}/publish`, {}],
            ["POST", `/workout/plans/${plan._id}/withdraw`],
            ["DELETE", `/workout/plans/${plan._id}`],
            ["GET", "/coach/exercises"],
        ];
        for (const args of tries) assert.equal((await as(client)(...args)).status, 403, args.join(" "));
        assert.equal((await as(other)("GET", `/workout/plans/${plan._id}`)).status, 403);
        assert.equal((await as(other)("GET", `/workout/plans?userId=${client.id}`)).body.data.docs.length, 0);
    });

    test("a log can name only the client's own published plan", async () => {
        const plan = await publishNew(client.id);
        const log = (user, planId) => as(user)("POST", "/workout/logs", { planId, exercises: [{ exerciseName: "Squat", sets: 3, reps: 8 }] });
        const ok = await log(client, plan._id);
        assert.equal(ok.status, 201);
        assert.equal((await WorkoutLog.findById(ok.body.data._id)).planId.toString(), plan._id);
        assert.equal((await log(other, plan._id)).status, 400);
        assert.equal((await log(client, (await saveDraft(client.id))._id)).status, 400);
    });
});

describe("exercise library", () => {
    beforeEach(() => Exercise.deleteMany({}));
    const press = { name: "Chest Press", nameAr: "ضغط الصدر", muscleGroup: "chest", category: "strength", mediaUrl: "https://example.test/press" };

    test("the coach can add, change and archive exercises, each name once", async () => {
        const created = await byCoach("POST", "/coach/exercises", press);
        assert.equal(created.status, 201, created.text);
        const again = await byCoach("POST", "/coach/exercises", { ...press, name: "chest press" });
        assert.equal(again.status, 409);
        assert.equal(again.body.errors[0].code, "EXERCISE_EXISTS");
        const path = `/coach/exercises/${created.body.data._id}`;
        assert.equal((await byCoach("PATCH", path, { isArchived: true })).body.data.isArchived, true);
        assert.equal((await byCoach("POST", "/coach/exercises", press)).status, 201, "an archived name is free again");
        assert.equal((await byCoach("PATCH", path, { isArchived: false })).status, 409);
    });

    test("a link must be a web address", async () => {
        for (const mediaUrl of ["javascript:alert(1)", "not a link"]) {
            assert.equal((await byCoach("POST", "/coach/exercises", { ...press, mediaUrl })).status, 400, mediaUrl);
        }
    });

    test("the starter set is added once, even with two taps", async () => {
        await Promise.all([byCoach("POST", "/coach/exercises/starter"), byCoach("POST", "/coach/exercises/starter")]);
        const { data } = (await byCoach("POST", "/coach/exercises/starter")).body;
        assert.ok(data.length > 30);
        assert.equal(new Set(data.map((e) => e.name)).size, data.length);
    });

    test("a plan copies names and links, and later library changes leave a published plan alone", async () => {
        const { _id } = (await byCoach("POST", "/coach/exercises", press)).body.data;
        const plan = await publishNew(client.id, { exercises: [{ ...squat, exerciseId: _id, exerciseName: "typed wrong" }] });
        assert.equal(plan.exercises[0].exerciseName, "Chest Press");
        assert.equal(plan.exercises[0].mediaUrl, press.mediaUrl);
        assert.equal(plan.exercises[0].sets, 3);
        await byCoach("PATCH", `/coach/exercises/${_id}`, { name: "Renamed" });
        assert.equal((await WorkoutPlan.findById(plan._id)).exercises[0].exerciseName, "Chest Press");
    });
});

describe("approved AI suggestions", () => {
    const suggest = async (changes) => {
        const workout = await publishNew(client.id);
        const draft = (await byCoach("PUT", "/nutrition/plans/draft", { customerId: client.id, title: "Cut", targetCalories: 2000 })).body.data;
        await publish(draft, {}, "nutrition");
        return PlanAdjustment.create({
            userId: client.id, analysisId: new mongoose.Types.ObjectId(), workoutPlanId: workout._id, nutritionPlanId: draft._id,
            summary: "More weight", workoutChanges: [], nutritionChanges: [], ...changes,
        });
    };
    const heavier = { workoutChanges: [{ exercise: "squat", changeType: "weight", currentValue: 80, suggestedValue: 85, reason: "Progress" }] };
    const approve = (proposal) => byCoach("POST", `/plan-adjustments/${proposal._id}/approve`, {});

    test("they publish a new version of the plan they change, once, and leave the coach's draft alone", async () => {
        const proposal = await suggest(heavier);
        const draft = await saveDraft(client.id, { title: "My draft" });
        const results = await Promise.all([approve(proposal), approve(proposal)]);
        assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
        const plans = await WorkoutPlan.find({ customerId: client.id, status: { $ne: "draft" } }).sort("version");
        assert.deepEqual(plans.map((p) => [p.version, p.status, p.exercises[0].targetWeight]), [[1, "archived", 80], [2, "active", 85]]);
        assert.equal((await WorkoutPlan.findById(draft._id)).title, "My draft");
        assert.equal(await NutritionPlan.countDocuments({ customerId: client.id }), 1, "nutrition did not change");
    });

    test("nutrition suggestions change only the target", async () => {
        const proposal = await suggest({ nutritionChanges: [
            { field: "targetCalories", currentValue: 2000, suggestedValue: 1800, reason: "Plateau" },
            { field: "customerId", currentValue: "x", suggestedValue: other.id, reason: "Not allowed" },
        ] });
        assert.equal((await approve(proposal)).status, 200);
        const plan = await NutritionPlan.findOne({ customerId: client.id, status: "active" });
        assert.equal(plan.targetCalories, 1800);
        assert.equal(plan.version, 2);
    });

    test("they are refused when the plan changed meanwhile", async () => {
        const proposal = await suggest(heavier);
        await publishNew(client.id, { title: "Newer" });
        assert.equal((await approve(proposal)).status, 409);
    });
});
