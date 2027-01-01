import { after, afterEach, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createClient, createUser, request, startTestServer, stopTestServer } from "./helpers/harness.js";
import { AIAnalysis } from "../models/AIAnalysis.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { User } from "../models/User.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { checkSettings, fillSettings } from "../config/env.js";

const ANALYSIS = { summary: "Good month", strengths: ["Trains often"], weaknesses: [], riskLevel: "Low" };
const recommendation = (title) => ({ category: "workout", title, reason: "r", action: "a", priority: "High" });
const RECOMMENDATIONS = { recommendations: ["One", "Two", "Three"].map(recommendation) };

const realFetch = globalThis.fetch;
let calls, answers; // what was sent to the AI, and what it answers next
const geminiAnswer = (answer) => Response.json({ candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { text: typeof answer === "string" ? answer : JSON.stringify(answer) }] } }] });

let coach, client;
before(async () => {
    await startTestServer();
    coach = await createUser("Coach");
    globalThis.fetch = async (url, options) => {
        if (!/googleapis|langflow\.test/.test(String(url))) return realFetch(url, options);
        calls.push({ url: String(url), headers: options.headers, body: JSON.parse(options.body) });
        const answer = answers.length > 1 ? answers.shift() : answers[0];
        if (answer instanceof Error) throw answer;
        return answer instanceof Response ? answer.clone() : geminiAnswer(answer);
    };
});
after(async () => {
    globalThis.fetch = realFetch;
    await stopTestServer();
});
beforeEach(async () => {
    calls = [];
    answers = [ANALYSIS];
    Object.assign(process.env, { AI_MODE: "test", AI_PROVIDER: "gemini", GEMINI_API_KEY: "secret-key" });
    client = await createClient(coach);
});
afterEach(() => Object.assign(process.env, { AI_MODE: "off", AI_PROVIDER: "gemini", GEMINI_API_KEY: "" }));

const byCoach = (method, path, body, headers) => request(method, path, { token: coach.token, body, headers });
const markAsTest = (value = true) => byCoach("PATCH", `/coach/clients/${client.id}/test-client`, { isTestClient: value });
const ask = (what = "", headers) => byCoach("POST", `/analysis/${client.id}${what}`, undefined, headers);
const codeOf = (res) => res.body.errors?.[0]?.code;
const questionOf = (call) => call.body.contents[0].parts[0].text;

const addPlans = async () => {
    const dates = { customerId: client.id, status: "active", version: 1, startDate: new Date(), endDate: new Date(Date.now() + 1e9) };
    await WorkoutPlan.create({ ...dates, title: "Strength", exercises: [{ exerciseName: "Squat", day: "Monday", sets: 3, reps: "8-10", targetWeight: 80 }, { exerciseName: "Row", sets: 3, reps: "10", targetWeight: 40 }] });
    await NutritionPlan.create({ ...dates, title: "Cut", targetCalories: 2000, targetProtein: 150, meals: [{ mealName: "Lunch" }] });
};
const suggest = async (answer) => {
    await markAsTest();
    await addPlans();
    await ask();
    answers = [RECOMMENDATIONS];
    await ask("/recommendations");
    answers = [answer];
    calls = [];
    return await ask("/plan-adjustment");
};

describe("whose data may be sent", () => {
    const everyWay = async () => [
        await ask(), await ask("/recommendations"), await ask("/plan-adjustment"),
    ];

    test("nobody's while AI is off, not even a test client's", async () => {
        await markAsTest();
        for (const settings of [{ AI_MODE: "off" }, { AI_MODE: "yes" }, { AI_MODE: "test", GEMINI_API_KEY: "" }, { GEMINI_API_KEY: "k", AI_PROVIDER: "other" }]) {
            Object.assign(process.env, settings);
            for (const res of await everyWay()) assert.deepEqual([res.status, codeOf(res)], [403, "AI_OFF"], JSON.stringify(settings));
        }
        assert.equal(calls.length, 0);
    });

    test("in test mode only a marked client's, in every feature", async () => {
        for (const res of await everyWay()) assert.deepEqual([res.status, codeOf(res)], [403, "AI_TEST_ONLY"]);
        const feedback = await byCoach("POST", "/scores/generate-feedback", { userId: client.id, weekStartDate: "2026-12-28" });
        assert.equal(feedback.status, 200);
        const checkin = await request("POST", "/checkin", { token: client.token, body: { weight: 80, energyLevel: 5, mood: "Good" } });
        assert.equal(checkin.status, 201, checkin.text);
        await new Promise((resolve) => setTimeout(resolve, 200));
        assert.equal(calls.length, 0);

        assert.equal((await markAsTest()).body.data.isTestClient, true);
        assert.equal((await ask()).status, 201);
        await markAsTest(false);
        assert.equal(codeOf(await ask()), "AI_TEST_ONLY");
        assert.equal(calls.length, 1);
    });

    test("in live mode every active client's, but never a client's without a subscription", async () => {
        process.env.AI_MODE = "live";
        assert.equal((await ask()).status, 201);
        client = await createClient(coach, "expired");
        assert.equal(codeOf(await ask()), "CLIENT_NOT_ACTIVE");
        assert.equal(calls.length, 1);
    });

    test("a check-in of a test client is analysed by itself", async () => {
        await markAsTest();
        await request("POST", "/checkin", { token: client.token, body: { weight: 80, energyLevel: 5, mood: "Good" } });
        for (let i = 0; i < 50 && !await AIAnalysis.exists({ userId: client.id }); i++) await new Promise((resolve) => setTimeout(resolve, 50));
        assert.ok(await AIAnalysis.exists({ userId: client.id }));
    });

    test("only the coach can mark a test client, and a client cannot use AI", async () => {
        const mine = { token: client.token, body: { isTestClient: true } };
        assert.equal((await request("PATCH", `/coach/clients/${client.id}/test-client`, mine)).status, 403);
        await request("PATCH", "/users/profile", mine);
        await request("PATCH", "/users/update-profile", mine);
        assert.equal((await User.findById(client.id)).isTestClient, false);
        assert.equal((await request("POST", `/analysis/${client.id}`, { token: client.token })).status, 403);
    });

    test("the coach's account says which mode is on; a client's does not", async () => {
        assert.equal((await request("GET", "/auth/current-user", { token: coach.token })).body.data.user.aiMode, "test");
        assert.equal((await request("GET", "/auth/current-user", { token: client.token })).body.data.user.aiMode, undefined);
    });
});

describe("the question", () => {
    test("does not say who the client is, and the key is not in the address", async () => {
        await markAsTest();
        await addPlans();
        await ask();
        const [call] = calls;
        for (const secret of [client.id, client.user.email, client.user.username]) assert.ok(!questionOf(call).includes(secret), secret);
        assert.ok(!call.url.includes("secret-key"));
        assert.equal(call.headers["x-goog-api-key"], "secret-key");
        assert.match(call.url, /gemini-flash-latest:generateContent$/);
        assert.match(questionOf(call), /"targetCalories": 2000/);
    });

    test("asks for the coach's language, and made-up targets are not added", async () => {
        await markAsTest();
        await ask("", { "Accept-Language": "ar" });
        await ask("", { "Accept-Language": "en" });
        assert.match(questionOf(calls[0]), /in Arabic/);
        assert.match(questionOf(calls[1]), /in English/);
        assert.match(questionOf(calls[1]), /"targetCalories": null/);
    });
});

describe("the answer", () => {
    test("one unusable answer is asked for again; two are an error and nothing is saved", async () => {
        await markAsTest();
        answers = ["Sorry, I cannot", `\`\`\`json\n${JSON.stringify(ANALYSIS)}\n\`\`\``];
        const good = await ask();
        assert.equal(good.status, 201, good.text);
        assert.equal(good.body.data.riskLevel, "low");
        assert.equal(calls.length, 2);

        await AIAnalysis.deleteMany({});
        answers = [{ summary: "" }];
        const bad = await ask();
        assert.deepEqual([bad.status, codeOf(bad)], [502, "AI_BAD_ANSWER"]);
        assert.equal(await AIAnalysis.countDocuments(), 0);
    });

    test("a refusal, a limit and a lost connection each get their own code, and no secrets", async () => {
        await markAsTest();
        const refuse = (status) => Response.json({ error: { message: "internal detail" } }, { status });
        for (const [answer, status, code] of [
            [refuse(400), 502, "AI_SETUP"], [refuse(404), 502, "AI_SETUP"], [refuse(429), 429, "AI_LIMIT"],
            [refuse(503), 502, "AI_UNAVAILABLE"], [new TypeError("fetch failed"), 502, "AI_UNAVAILABLE"],
            [Response.json({ promptFeedback: { blockReason: "SAFETY" } }), 502, "AI_BAD_ANSWER"],
        ]) {
            answers = [answer];
            const res = await ask();
            assert.deepEqual([res.status, codeOf(res)], [status, code]);
            assert.ok(!res.text.includes("internal detail") && !res.text.includes("secret-key"));
        }
    });

    test("weekly feedback uses AI, and a template when AI fails", async () => {
        await markAsTest();
        answers = ["  Well done!  "];
        const feedback = () => byCoach("POST", "/scores/generate-feedback", { userId: client.id, weekStartDate: "2026-12-28" });
        assert.equal((await feedback()).body.data.feedback, "Well done!");
        answers = [new TypeError("fetch failed")];
        assert.match((await feedback()).body.data.feedback, /missed you/);
    });
});

describe("plan suggestions", () => {
    const change = (exercise, changeType, suggestedValue, currentValue = 1) => ({ exercise, changeType, currentValue, suggestedValue, reason: "r" });

    test("only changes that fit the plan are kept, with the plan's own current values", async () => {
        const res = await suggest({
            summary: "s",
            workoutChanges: [
                change("squat", "increase_weight", "85", 999), change("Squat", "increase_sets", 4), change("Row", "change_reps", "8-12"),
                change("Bench", "increase_weight", 50), change("Row", "replace_exercise", "Pull-up"), change("Row", "increase_weight", 5000), change("Row", "increase_sets", 3),
            ],
            nutritionChanges: [{ field: "targetCalories", currentValue: 1, suggestedValue: "1900", reason: "r" }, { field: "title", currentValue: "a", suggestedValue: 5, reason: "r" }, { field: "targetProtein", suggestedValue: 0, reason: "r" }],
        });
        assert.equal(res.status, 201, res.text);
        assert.deepEqual(res.body.data.workoutChanges.map((c) => [c.exercise, c.currentValue, c.suggestedValue]), [["Squat", 80, 85], ["Squat", 3, 4], ["Row", "10", "8-12"]]);
        assert.deepEqual(res.body.data.nutritionChanges.map((c) => [c.field, c.currentValue, c.suggestedValue]), [["targetCalories", 2000, 1900]]);
        assert.equal((await WorkoutPlan.findOne({ customerId: client.id, status: "active" })).version, 1, "nothing changes before the coach approves");

        const url = `/plan-adjustments/${res.body.data._id}/approve`;
        const bad = await byCoach("POST", url, { workoutChanges: [{ suggestedValue: "" }] });
        assert.deepEqual([bad.status, codeOf(bad)], [400, "AI_BAD_VALUE"]);
        const ok = await byCoach("POST", url, { workoutChanges: [{ suggestedValue: "82.5" }], nutritionChanges: [{ suggestedValue: "1850" }] });
        assert.equal(ok.status, 200, ok.text);
        const plan = await WorkoutPlan.findOne({ customerId: client.id, status: "active" });
        assert.deepEqual([plan.version, plan.exercises[0].targetWeight, plan.exercises[0].sets, plan.exercises[1].reps, plan.exercises[1].targetWeight], [2, 82.5, 4, "8-12", 40]);
        const food = await NutritionPlan.findOne({ customerId: client.id, status: "active" });
        assert.deepEqual([food.version, food.targetCalories, food.targetProtein, food.meals.length], [2, 1850, 150, 1]);
    });

    test("a suggestion without any usable change is an error, and no change at all is fine", async () => {
        const useless = await suggest({ summary: "s", workoutChanges: [change("Bench", "increase_weight", 50)], nutritionChanges: [] });
        assert.equal(codeOf(useless), "AI_BAD_ANSWER");
        answers = [{ summary: "Keep going", workoutChanges: [], nutritionChanges: [] }];
        assert.equal((await ask("/plan-adjustment")).status, 201);
    });
});

describe("settings", () => {
    test("Langflow can take Gemini's place without any other change", async () => {
        Object.assign(process.env, { AI_PROVIDER: "langflow", LANGFLOW_API_URL: "https://langflow.test/", LANGFLOW_FLOW_ID: "flow1", LANGFLOW_API_KEY: "k" });
        await markAsTest();
        answers = [Response.json({ outputs: [{ outputs: [{ results: { message: { text: JSON.stringify(ANALYSIS) } } }] }] })];
        const res = await ask();
        assert.equal(res.status, 201, res.text);
        assert.equal(calls[0].url, "https://langflow.test/api/v1/run/flow1?stream=false");
        for (const key of ["LANGFLOW_API_URL", "LANGFLOW_FLOW_ID", "LANGFLOW_API_KEY"]) delete process.env[key];
    });

    test("AI is off by default, and a half-finished setup is named in the log", () => {
        const warnings = (env) => checkSettings(fillSettings(env)).warnings.filter((text) => text.startsWith("AI "));
        assert.deepEqual(warnings({}), []);
        assert.match(warnings({ AI_MODE: "Test" })[0], /GEMINI_API_KEY is missing/);
        assert.deepEqual(warnings({ AI_MODE: "Test", GEMINI_API_KEY: "k" }), []);
        assert.match(warnings({ AI_MODE: "on" })[0], /off, test or live/);
        assert.match(warnings({ AI_MODE: "test", AI_PROVIDER: "langflow" })[0], /LANGFLOW_API_URL and LANGFLOW_FLOW_ID/);
        assert.match(warnings({ AI_MODE: "live", GEMINI_API_KEY: "k" })[0], /paid plan/);
    });
});
