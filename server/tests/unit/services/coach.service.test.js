import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/User.model.js", () => ({
    User: { findById: vi.fn(), paginate: vi.fn(), countDocuments: vi.fn(), find: vi.fn() },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { find: vi.fn(), findOneAndUpdate: vi.fn() },
}));
vi.mock("../../../models/WorkoutLog.model.js", () => ({
    WorkoutLog: { paginate: vi.fn(), distinct: vi.fn(), countDocuments: vi.fn(), find: vi.fn(), aggregate: vi.fn() },
}));
vi.mock("../../../models/NutritionLog.model.js", () => ({
    NutritionLog: { paginate: vi.fn(), countDocuments: vi.fn(), find: vi.fn(), aggregate: vi.fn() },
}));
vi.mock("../../../models/Score.model.js", () => ({
    AdherenceScore: { findOneAndUpdate: vi.fn(), aggregate: vi.fn() },
}));
vi.mock("../../../models/Notification.model.js", () => ({
    Notification: { countDocuments: vi.fn() },
}));
vi.mock("../../../models/Payment.model.js", () => ({
    default: { aggregate: vi.fn(), find: vi.fn(), countDocuments: vi.fn(), findOne: vi.fn() },
}));
vi.mock("../../../models/SubscriptionPackage.model.js", () => ({
    SubscriptionPackage: { create: vi.fn(), findOneAndUpdate: vi.fn(), find: vi.fn() },
}));
vi.mock("../../../models/Subscription.model.js", () => ({
    Subscription: { find: vi.fn(), findOne: vi.fn() },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: { sendNotification: vi.fn(async () => ({})) },
}));

const { User } = await import("../../../models/User.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { WorkoutLog } = await import("../../../models/WorkoutLog.model.js");
const { NutritionLog } = await import("../../../models/NutritionLog.model.js");
const { AdherenceScore } = await import("../../../models/Score.model.js");
const { Notification } = await import("../../../models/Notification.model.js");
const Payment = (await import("../../../models/Payment.model.js")).default;
const { SubscriptionPackage } = await import("../../../models/SubscriptionPackage.model.js");
const { Subscription } = await import("../../../models/Subscription.model.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { CoachService } = await import("../../../services/coach.service.js");

const COACH_ID = "507f1f77bcf86cd799439011";
const CUSTOMER_ID = "507f1f77bcf86cd799439022";

describe("CoachService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    describe("getCoachName", () => {
        it("prefers the profile fullName", async () => {
            User.findById.mockReturnValue(mockQuery({ username: "c", profile: { fullName: "Coach Full" } }));
            await expect(CoachService.getCoachName("c1")).resolves.toBe("Coach Full");
        });

        it("falls back to username, then to 'Coach'", async () => {
            User.findById.mockReturnValueOnce(mockQuery({ username: "coachy", profile: null }));
            await expect(CoachService.getCoachName("c1")).resolves.toBe("coachy");

            User.findById.mockReturnValueOnce(mockQuery(null));
            await expect(CoachService.getCoachName("c1")).resolves.toBe("Coach");
        });
    });

    describe("getMyCustomers", () => {
        it("queries only customers with active subscriptions", async () => {
            Subscription.find.mockReturnValue(mockQuery([{ customerId: "u1" }, { customerId: "u2" }]));
            User.paginate.mockResolvedValue({ docs: [] });

            await CoachService.getMyCustomers("c1", {});

            expect(User.paginate).toHaveBeenCalledWith(
                { _id: { $in: ["u1", "u2"] }, role: "Customer" },
                expect.objectContaining({ select: "-password -refreshToken" })
            );
        });

        it("adds search and restricted-status filters", async () => {
            Subscription.find.mockReturnValue(mockQuery([{ customerId: "u1" }]));
            Profile.find.mockReturnValue(mockQuery([{ userId: "u1" }]));
            User.paginate.mockResolvedValue({ docs: [] });

            await CoachService.getMyCustomers("c1", { search: "jane", status: "restricted" });

            const query = User.paginate.mock.calls[0][0];
            expect(query.isRestricted).toBe(true);
            expect(query.$or).toEqual([
                { _id: { $in: ["u1"] } },
                { email: { $regex: "jane", $options: "i" } },
                { username: { $regex: "jane", $options: "i" } },
            ]);
        });

        it("maps status=active to isRestricted false", async () => {
            Subscription.find.mockReturnValue(mockQuery([]));
            User.paginate.mockResolvedValue({ docs: [] });
            await CoachService.getMyCustomers("c1", { status: "active" });
            expect(User.paginate.mock.calls[0][0].isRestricted).toBe(false);
        });
    });

    describe("getCustomerDetails", () => {
        it("throws 404 when there is no active subscription", async () => {
            Subscription.findOne.mockResolvedValue(null);
            await expect(CoachService.getCustomerDetails("u1", "c1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("returns the populated customer", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            const customer = { _id: "u1", profile: {} };
            User.findById.mockReturnValue(mockQuery(customer));
            await expect(CoachService.getCustomerDetails("u1", "c1")).resolves.toBe(customer);
        });

        it("throws 404 when the customer record vanished", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            User.findById.mockReturnValue(mockQuery(null));
            await expect(CoachService.getCustomerDetails("u1", "c1")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updateCustomerProfile", () => {
        const update = { age: 30, weight: 70, height: 175, gender: "female", medicalConditions: [], fitnessGoal: "cut" };

        it("throws 404 without an active subscription", async () => {
            Subscription.findOne.mockResolvedValue(null);
            await expect(CoachService.updateCustomerProfile("u1", "c1", update)).rejects.toMatchObject({ statusCode: 404 });
            expect(Profile.findOneAndUpdate).not.toHaveBeenCalled();
        });

        it("updates fitness fields, notifies the customer, and returns the refreshed user", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            Profile.findOneAndUpdate.mockResolvedValue({ _id: "prof1" });
            const refreshed = { _id: "u1", profile: {} };
            User.findById
                .mockReturnValueOnce(mockQuery({ username: "coach", profile: { fullName: "Coach" } })) // getCoachName
                .mockReturnValueOnce(mockQuery(refreshed));

            const result = await CoachService.updateCustomerProfile("u1", "c1", update);

            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: "u1" },
                { $set: expect.objectContaining({ age: 30, fitnessGoal: "cut" }) },
                { new: true, runValidators: true }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "u1", "c1", "CLIENT_PROFILE_UPDATED",
                expect.any(String), expect.stringContaining("Coach"), { coachId: "c1" }
            );
            expect(result).toBe(refreshed);
        });

        it("throws 404 when the profile does not exist", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            Profile.findOneAndUpdate.mockResolvedValue(null);
            await expect(CoachService.updateCustomerProfile("u1", "c1", update)).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("getCustomerLogs", () => {
        it("throws 403 without an active subscription", async () => {
            Subscription.findOne.mockResolvedValue(null);
            await expect(CoachService.getCustomerLogs("u1", "c1", {})).rejects.toMatchObject({ statusCode: 403 });
        });

        it("returns both log types when no type filter is given", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            WorkoutLog.paginate.mockResolvedValue({ docs: ["w"] });
            NutritionLog.paginate.mockResolvedValue({ docs: ["n"] });

            const logs = await CoachService.getCustomerLogs("u1", "c1", {});
            expect(logs.workouts.docs).toEqual(["w"]);
            expect(logs.nutrition.docs).toEqual(["n"]);
        });

        it("returns only the requested type", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            WorkoutLog.paginate.mockResolvedValue({ docs: ["w"] });

            const logs = await CoachService.getCustomerLogs("u1", "c1", { type: "workout" });
            expect(logs.workouts).toBeDefined();
            expect(logs.nutrition).toBeUndefined();
            expect(NutritionLog.paginate).not.toHaveBeenCalled();
        });
    });

    describe("submitAdherenceScore", () => {
        const data = { userId: "u1", checkInId: "chk1", weekStartDate: "2026-07-06", workoutAdherence: 80, nutritionAdherence: 91 };

        it("throws 403 without an active subscription", async () => {
            Subscription.findOne.mockResolvedValue(null);
            await expect(CoachService.submitAdherenceScore("c1", data)).rejects.toMatchObject({ statusCode: 403 });
        });

        it("upserts the weekly score with the rounded average and notifies the customer", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            const score = { _id: "score1" };
            AdherenceScore.findOneAndUpdate.mockResolvedValue(score);

            const result = await CoachService.submitAdherenceScore("c1", data);

            expect(result).toBe(score);
            expect(AdherenceScore.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: "u1", coachId: "c1", weekStartDate: "2026-07-06" },
                { $set: expect.objectContaining({ adherenceScore: 86 }) },
                { upsert: true, new: true, runValidators: true }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "u1", "c1", "ADHERENCE_SCORE_SUBMITTED",
                expect.any(String), expect.any(String), { scoreId: "score1" }
            );
        });
    });

    describe("getDashboardSummary", () => {
        it("aggregates customer, revenue, adherence, and notification stats", async () => {
            Subscription.find.mockReturnValue(mockQuery([{ customerId: "u1" }, { customerId: "u2" }]));
            User.countDocuments
                .mockResolvedValueOnce(2)   // totalCustomers
                .mockResolvedValueOnce(1);  // newCustomersLast7Days
            User.find.mockReturnValue(mockQuery([{ _id: "u1" }, { _id: "u2" }]));
            WorkoutLog.distinct.mockResolvedValue(["u1"]);
            WorkoutLog.countDocuments.mockResolvedValue(3);
            NutritionLog.countDocuments.mockResolvedValue(2);
            Payment.aggregate.mockResolvedValue([{
                totalRevenue: [{ total: 500 }],
                growthMetrics: [{ currentPeriodRevenue: 300, previousPeriodRevenue: 200 }],
                activePlans: [{ count: 4 }],
            }]);
            AdherenceScore.aggregate.mockResolvedValue([{ avgWorkout: 80, avgNutrition: 90 }]);
            Notification.countDocuments.mockResolvedValue(7);

            const summary = await CoachService.getDashboardSummary(COACH_ID);

            expect(summary).toEqual({
                totalCustomers: 2,
                newCustomersLast7Days: 1,
                inactiveCustomers: 1,
                pendingLogs: 5,
                totalRevenue: 500,
                revenueChangePercentage: 50,
                activePlansCount: 4,
                averageAdherence: 85,
                unreadNotificationsCount: 7,
            });
        });

        it("reports 100% growth from a zero baseline and zero defaults on empty aggregates", async () => {
            Subscription.find.mockReturnValue(mockQuery([]));
            User.countDocuments.mockResolvedValue(0);
            User.find.mockReturnValue(mockQuery([]));
            WorkoutLog.distinct.mockResolvedValue([]);
            WorkoutLog.countDocuments.mockResolvedValue(0);
            NutritionLog.countDocuments.mockResolvedValue(0);
            Payment.aggregate.mockResolvedValue([{
                totalRevenue: [],
                growthMetrics: [{ currentPeriodRevenue: 100, previousPeriodRevenue: 0 }],
                activePlans: [],
            }]);
            AdherenceScore.aggregate.mockResolvedValue([]);
            Notification.countDocuments.mockResolvedValue(0);

            const summary = await CoachService.getDashboardSummary(COACH_ID);

            expect(summary.revenueChangePercentage).toBe(100);
            expect(summary.totalRevenue).toBe(0);
            expect(summary.averageAdherence).toBe(0);
            expect(summary.inactiveCustomers).toBe(0);
        });
    });

    describe("getCustomerProgress", () => {
        it("throws 403 without an active subscription", async () => {
            Subscription.findOne.mockResolvedValue(null);
            await expect(CoachService.getCustomerProgress(CUSTOMER_ID, COACH_ID)).rejects.toMatchObject({ statusCode: 403 });
        });

        it("merges nutrition and workout stats by label", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            NutritionLog.aggregate.mockResolvedValue([
                { _id: "2026-W27", avgCalories: 2100.6 },
            ]);
            WorkoutLog.aggregate.mockResolvedValue([
                { _id: "2026-W27", avgWeight: 80.4 },
                { _id: "2026-W28", avgWeight: 82 },
            ]);

            const result = await CoachService.getCustomerProgress(CUSTOMER_ID, COACH_ID, "weekly");

            expect(result).toEqual([
                { label: "2026-W27", avgCalories: 2101, avgWeight: 80 },
                { label: "2026-W28", avgCalories: 0, avgWeight: 82 },
            ]);
        });

        it("uses a daily date format for period=daily", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            NutritionLog.aggregate.mockResolvedValue([]);
            WorkoutLog.aggregate.mockResolvedValue([]);

            await CoachService.getCustomerProgress(CUSTOMER_ID, COACH_ID, "daily");

            const pipeline = NutritionLog.aggregate.mock.calls[0][0];
            const group = pipeline.find((stage) => stage.$group);
            expect(group.$group._id.$dateToString.format).toBe("%Y-%m-%d");
        });
    });

    describe("getRecentActivity", () => {
        it("merges workouts, nutrition, and payments sorted newest-first", async () => {
            Subscription.find.mockReturnValue(mockQuery([{ customerId: "u1" }]));
            WorkoutLog.find.mockReturnValue(mockQuery([{
                userId: { _id: "u1", username: "jane", profile: { fullName: "Jane" } },
                exercises: [{}, {}],
                createdAt: "2026-07-08T10:00:00Z",
                status: "completed",
            }]));
            NutritionLog.find.mockReturnValue(mockQuery([{
                userId: { _id: "u1", username: "jane", profile: null },
                totalDailyCalories: 2000,
                createdAt: "2026-07-09T10:00:00Z",
                status: "pending",
            }]));
            Payment.find.mockReturnValue(mockQuery([{
                userId: null,
                amount: 50,
                createdAt: "2026-07-07T10:00:00Z",
                status: "completed",
            }]));

            const activities = await CoachService.getRecentActivity("c1");

            expect(activities.map((a) => a.type)).toEqual(["nutrition", "workout", "payment"]);
            expect(activities[0]).toMatchObject({ userName: "jane", content: expect.stringContaining("2000") });
            expect(activities[1]).toMatchObject({ userName: "Jane", content: expect.stringContaining("2 exercises") });
            expect(activities[2]).toMatchObject({ userName: "Unknown Client", content: expect.stringContaining("$50") });
        });
    });

    describe("packages", () => {
        it("createPackage creates an active package for the coach", async () => {
            const pkg = { _id: "pkg1" };
            SubscriptionPackage.create.mockResolvedValue(pkg);

            const result = await CoachService.createPackage("c1", {
                title: "Gold", description: "d", price: 49, durationDays: 30,
            });

            expect(result).toBe(pkg);
            expect(SubscriptionPackage.create).toHaveBeenCalledWith({
                coachId: "c1", title: "Gold", description: "d", price: 49, durationDays: 30, isActive: true,
            });
        });

        it("updatePackage scopes the update to the owning coach", async () => {
            const pkg = { _id: "pkg1" };
            SubscriptionPackage.findOneAndUpdate.mockResolvedValue(pkg);

            await expect(CoachService.updatePackage("pkg1", "c1", { price: 59 })).resolves.toBe(pkg);
            expect(SubscriptionPackage.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: "pkg1", coachId: "c1" },
                { $set: { price: 59 } },
                { new: true, runValidators: true }
            );
        });

        it("updatePackage throws 404 when not found or not owned", async () => {
            SubscriptionPackage.findOneAndUpdate.mockResolvedValue(null);
            await expect(CoachService.updatePackage("pkg1", "other", {})).rejects.toMatchObject({ statusCode: 404 });
        });

        it("getMyPackages lists all of the coach's packages", async () => {
            const query = mockQuery([{ _id: "pkg1" }]);
            SubscriptionPackage.find.mockReturnValue(query);
            await expect(CoachService.getMyPackages("c1")).resolves.toEqual([{ _id: "pkg1" }]);
            expect(SubscriptionPackage.find).toHaveBeenCalledWith({ coachId: "c1" });
        });

        it("getCoachPackagesPublic lists only active packages", async () => {
            SubscriptionPackage.find.mockReturnValue(mockQuery([]));
            await CoachService.getCoachPackagesPublic("c1");
            expect(SubscriptionPackage.find).toHaveBeenCalledWith({ coachId: "c1", isActive: true });
        });
    });

    describe("payments", () => {
        it("getCoachPayments paginates with optional status filter", async () => {
            Payment.countDocuments.mockResolvedValue(25);
            const query = mockQuery([{ _id: "pay1" }]);
            Payment.find.mockReturnValue(query);

            const result = await CoachService.getCoachPayments("c1", { page: 2, limit: 10, status: "completed" });

            expect(Payment.countDocuments).toHaveBeenCalledWith({ coachId: "c1", status: "completed" });
            expect(query.skip).toHaveBeenCalledWith(10);
            expect(query.limit).toHaveBeenCalledWith(10);
            expect(result).toMatchObject({ totalDocs: 25, page: 2, totalPages: 3, docs: [{ _id: "pay1" }] });
        });

        it("getCoachPaymentById returns the coach's payment", async () => {
            const payment = { _id: "pay1" };
            Payment.findOne.mockReturnValue(mockQuery(payment));
            await expect(CoachService.getCoachPaymentById("c1", "pay1")).resolves.toBe(payment);
            expect(Payment.findOne).toHaveBeenCalledWith({ _id: "pay1", coachId: "c1" });
        });

        it("getCoachPaymentById throws 404 for other coaches' payments", async () => {
            Payment.findOne.mockReturnValue(mockQuery(null));
            await expect(CoachService.getCoachPaymentById("c1", "pay1")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
