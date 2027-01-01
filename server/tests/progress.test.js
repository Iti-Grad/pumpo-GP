import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createClient, createUser, request, startTestServer, stopTestServer, subscribe } from "./helpers/harness.js";
import { AdherenceScore } from "../models/Score.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { ContextBuilderService } from "../services/analysis/contextBuilder.service.js";
import { calculateAdherence } from "../utils/adherence.js";
import { addDays, between, countDays, dayOf, today, weekOf } from "../utils/days.js";

const at = (day, time = "12:00") => new Date(`${day}T${time}:00Z`);

describe("days", () => {
    test("a day starts at midnight in Cairo, in winter and in summer", () => {
        const range = between("date", { from: "2026-01-10", to: "2026-01-10" }).date;
        assert.equal(range.$gte.toISOString(), "2026-01-09T22:00:00.000Z");
        assert.equal(range.$lt.toISOString(), "2026-01-10T22:00:00.000Z");
        assert.equal(between("date", { from: "2026-07-10", to: "2026-07-10" }).date.$gte.toISOString(), "2026-07-09T21:00:00.000Z");
        assert.deepEqual(between("date", {}), {});
    });

    test("every moment of two years belongs to exactly its own day, also when the clock changes", () => {
        for (let day = "2026-01-01"; day < "2028-01-01"; day = addDays(day, 1)) {
            const { $gte, $lt } = between("d", { from: day, to: day }).d;
            assert.equal(dayOf($gte), day);
            assert.equal(dayOf(new Date($gte - 1)), addDays(day, -1));
            assert.equal(dayOf(new Date($lt - 1)), day);
        }
        assert.equal(countDays("2026-01-01", "2026-12-31"), 365);
        assert.equal(weekOf("2026-01-11"), "2026-01-05", "Sunday belongs to the week of the Monday before");
    });
});

// 5 January 2026 is a Monday
describe("the adherence score", () => {
    const plan = (overrides = {}) => ({
        publishedAt: at("2025-12-01"), endDate: at("2026-12-01"), exercises: [{ day: "Monday" }, { day: "Monday" }, { day: "Thursday" }], targetCalories: 2000, ...overrides,
    });
    const score = ({ trained = [], calories = {}, ...rest } = {}) => calculateAdherence({
        from: "2026-01-05", to: "2026-01-18", workoutPlans: [plan()], nutritionPlans: [plan()],
        periods: [{ start: at("2025-12-01"), end: at("2026-12-01") }],
        trainingDays: new Set(trained), caloriesByDay: new Map(Object.entries(calories)), ...rest,
    });

    test("two training days a week make four workouts in two weeks", () => {
        const result = score({ trained: ["2026-01-05", "2026-01-08", "2026-01-12"] });
        assert.deepEqual([result.trained, result.sessions, result.workout], [3, 4, 75]);
        assert.deepEqual(result.weeks.map((week) => week.workout), [100, 50]);
    });

    test("another day of the same week counts, and extra workouts do not repair another week", () => {
        assert.equal(score({ trained: ["2026-01-07", "2026-01-10"] }).trained, 2);
        assert.equal(score({ trained: ["2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08", "2026-01-09"] }).workout, 50);
    });

    test("only the chosen days count", () => {
        const trained = ["2026-01-05", "2026-01-08"];
        assert.equal(score({ trained, to: "2026-01-11" }).workout, 100);
        assert.equal(score({ trained: [], from: "2026-01-12" }).workout, 0);
        assert.equal(score({ from: "2026-01-06", to: "2026-01-07" }).workout, null, "nothing was planned on these days");
    });

    test("a nutrition day counts within 10% of the target, and a day without food does not", () => {
        const result = score({ to: "2026-01-08", calories: { "2026-01-05": 2200, "2026-01-06": 1800, "2026-01-07": 2201 } });
        assert.deepEqual([result.followed, result.mealDays, result.nutrition], [2, 4, 50]);
    });

    test("the overall score is the average, or the only one there is", () => {
        const both = score({ to: "2026-01-05", trained: ["2026-01-05"] });
        assert.deepEqual([both.workout, both.nutrition, both.overall], [100, 0, 50]);
        assert.equal(score({ to: "2026-01-05", trained: ["2026-01-05"], nutritionPlans: [] }).overall, 100);
        assert.equal(score({ workoutPlans: [], nutritionPlans: [] }).overall, null);
    });

    test("nothing is expected before the plan, after it ends, or without a subscription", () => {
        assert.equal(score({ workoutPlans: [plan({ publishedAt: at("2026-01-09") })] }).sessions, 2);
        assert.equal(score({ workoutPlans: [plan({ endDate: at("2026-01-09") })] }).sessions, 2);
        assert.equal(score({ workoutPlans: [plan({ archivedAt: at("2026-01-09") })] }).sessions, 2);
        assert.equal(score({ periods: [{ start: at("2026-01-09"), end: at("2026-02-01") }] }).sessions, 2);
        assert.equal(score({ periods: [] }).sessions, 0);
    });

    test("every day is measured against the plan of that day", () => {
        const workoutPlans = [
            plan({ publishedAt: at("2026-01-11"), exercises: [{ day: "Monday" }] }),
            plan({ archivedAt: at("2026-01-11") }),
        ];
        assert.deepEqual(score({ workoutPlans }).weeks.map((week) => week.sessions), [2, 1]);
    });

    test("today is not a missed day yet, and the future is not counted", () => {
        const day = today();
        const everyDay = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((name) => ({ day: name }));
        const data = { from: day, to: addDays(day, 5), workoutPlans: [plan({ endDate: at("2999-01-01"), exercises: everyDay })], periods: [{ start: at("2025-12-01"), end: at("2999-01-01") }] };
        assert.equal(score(data).workout, null);
        assert.equal(score({ ...data, trained: [day] }).workout, 100);
    });
});

describe("the coach's date range", () => {
    let coach, client, other;
    before(async () => {
        await startTestServer();
        coach = await createUser("Coach");
    });
    after(stopTestServer);

    const daysAgo = (count) => addDays(today(), -count);
    const range = (from, to = 0) => `from=${daysAgo(from)}&to=${daysAgo(to)}`;
    const get = (path, user = coach) => request("GET", path, { token: user.token });
    const progress = async (query) => (await get(`/coach/customer-progress/${client.id}?${query}`)).body.data;

    beforeEach(async () => {
        [client, other] = [await createClient(coach), await createClient(coach)];
        await subscribe(client, 30, { startDate: at(daysAgo(200)) });
        const everyDay = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => ({ exerciseName: "Squat", day }));
        const plan = { customerId: client.id, title: "Plan", status: "active", version: 1, publishedAt: at(daysAgo(100)), endDate: at(addDays(today(), 60)) };
        await WorkoutPlan.create({ ...plan, exercises: everyDay });
        await NutritionPlan.create({ ...plan, targetCalories: 2000 });
        for (const ago of [1, 5, 20, 60]) {
            const date = at(daysAgo(ago));
            await WorkoutLog.create({ userId: client.id, date, exercises: [{ exerciseName: "Squat", sets: 2, reps: 10, weight: ago }] });
            await NutritionLog.create({ userId: client.id, date, meals: [{ calories: 2000, protein: 100 + ago }] });
            await ProgressPhoto.create({ userId: client.id, date, frontImage: `https://x.test/${ago}`, sideImage: "https://x.test/s", backImage: "https://x.test/b" });
            await CheckIn.create({ userId: client.id, weekStartDate: date, createdAt: date, weight: 80 + ago, energyLevel: 5 });
        }
        await WorkoutLog.create({ userId: other.id, date: at(daysAgo(1)), exercises: [{ exerciseName: "Squat", sets: 9, reps: 9, weight: 99 }] });
    });

    test("every number comes from the chosen days of this client only", async () => {
        const week = await progress(range(6));
        assert.deepEqual([week.days, week.unit, week.points.length], [7, "day", 7]);
        assert.deepEqual(week.workouts, { total: 2, volume: 120 });
        assert.deepEqual(week.nutrition, { days: 2, calories: 2000, protein: 103 });
        assert.deepEqual([week.weight.latest, week.weight.change, week.weight.points.length], [81, -4, 2]);
        assert.deepEqual([week.adherence.trained, week.adherence.sessions, week.adherence.workout], [2, 6, 33]);

        const month = await progress(range(29));
        assert.equal(month.workouts.total, 3);
        assert.equal(month.adherence.sessions, 29);
        const quarter = await progress(range(89));
        assert.deepEqual([quarter.workouts.total, quarter.unit, quarter.weight.change], [4, "week", -59]);
        assert.equal(quarter.points.reduce((sum, point) => sum + point.workouts, 0), 4, "no log is lost between the points");

        const middle = await progress(range(21, 4));
        assert.deepEqual([middle.workouts.total, middle.weight.points.length], [2, 2], "both the first and last day are included");
    });

    test("an empty period shows no numbers instead of zeros", async () => {
        const empty = await progress(range(55, 50));
        assert.deepEqual([empty.nutrition.calories, empty.weight.latest, empty.weight.change], [null, null, null]);
        assert.equal(empty.workouts.total, 0);
        assert.equal(empty.adherence.workout, 0, "but missed workouts do count");
    });

    test("workouts, food logs and photos use the same days", async () => {
        for (const path of ["/workout/logs", "/nutrition/logs", "/progress"]) {
            const count = async (query) => (await get(`${path}?userId=${client.id}&${query}`)).body.data.totalDocs;
            assert.equal(await count(range(6)), 2, path);
            assert.equal(await count(range(21, 4)), 2, path);
            assert.equal(await count(""), 4, `${path} without days`);
            assert.equal((await get(`${path}?userId=${client.id}&${range(89)}`, other)).body.data.docs.filter((doc) => doc.userId === client.id).length, 0, "another client sees nothing");
        }
    });

    test("wrong dates are refused with a reason", async () => {
        const path = `/coach/customer-progress/${client.id}`;
        for (const query of ["from=2026-02-30&to=2026-03-01", "from=01/02/2026&to=2026-03-01", "from=2026-01-01", "from=2026-03-02&to=2026-03-01", "from=2020-01-01&to=2026-01-01"]) {
            const res = await get(`${path}?${query}`);
            assert.equal(res.status, 400, query);
            assert.ok(res.body.message, query);
        }
        assert.equal((await get("/workout/logs?from=2026-01-01")).status, 400);
        assert.equal((await get(`${path}?${range(6)}`, client)).status, 403, "only for the coach");
    });

    test("the AI gets the same calculated score, not a guessed number of workouts", async () => {
        const context = await ContextBuilderService.generateMonthlyAnalysisContext(client.id, at(daysAgo(6), "00:00"), new Date());
        assert.equal(context.workoutMetrics.plannedSessions, 6);
        assert.equal(context.adherence.workout, 33);
    });

    test("feedback stores the calculated score, whatever is sent with it", async () => {
        const res = await request("POST", "/coach/adherence-score", { token: coach.token, body: { userId: client.id, feedback: "Well done", workoutAdherence: 100 } });
        assert.equal(res.status, 200, res.text);
        const saved = await AdherenceScore.findOne({ userId: client.id });
        assert.deepEqual([saved.workoutAdherence, saved.nutritionAdherence, saved.feedback], [33, 33, "Well done"]);
        const noPlan = await request("POST", "/coach/adherence-score", { token: coach.token, body: { userId: other.id, feedback: "Hi" } });
        assert.equal(noPlan.body.data.adherenceScore, null);
    });
});
