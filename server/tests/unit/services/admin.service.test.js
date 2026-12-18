import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/User.model.js", () => ({
    User: {
        countDocuments: vi.fn(), find: vi.fn(), paginate: vi.fn(), findById: vi.fn(),
        findOne: vi.fn(), aggregate: vi.fn(), deleteOne: vi.fn(),
    },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: {
        find: vi.fn(), aggregate: vi.fn(), countDocuments: vi.fn(),
        findOneAndUpdate: vi.fn(), deleteOne: vi.fn(),
    },
}));
vi.mock("../../../models/Payment.model.js", () => ({
    default: { aggregate: vi.fn(), find: vi.fn(), countDocuments: vi.fn(), deleteMany: vi.fn() },
}));
vi.mock("../../../models/WorkoutLog.model.js", () => ({ WorkoutLog: { deleteMany: vi.fn() } }));
vi.mock("../../../models/WorkoutPlan.model.js", () => ({ WorkoutPlan: { deleteMany: vi.fn() } }));
vi.mock("../../../models/NutritionLog.model.js", () => ({ NutritionLog: { deleteMany: vi.fn() } }));
vi.mock("../../../models/NutritionPlan.model.js", () => ({ NutritionPlan: { deleteMany: vi.fn() } }));
vi.mock("../../../models/Score.model.js", () => ({ AdherenceScore: { aggregate: vi.fn(), deleteMany: vi.fn() } }));
vi.mock("../../../models/Post.model.js", () => ({ Post: { deleteMany: vi.fn(), updateMany: vi.fn() } }));
vi.mock("../../../models/Comment.model.js", () => ({ Comment: { deleteMany: vi.fn() } }));
vi.mock("../../../models/Connection.model.js", () => ({ Connection: { deleteMany: vi.fn() } }));
vi.mock("../../../models/Notification.model.js", () => ({ Notification: { deleteMany: vi.fn() } }));
vi.mock("../../../models/CheckIn.model.js", () => ({ CheckIn: { deleteMany: vi.fn() } }));
vi.mock("../../../models/ProgressPhoto.model.js", () => ({ ProgressPhoto: { deleteMany: vi.fn() } }));
vi.mock("../../../models/AIAnalysis.model.js", () => ({
    AIAnalysis: { deleteMany: vi.fn(), paginate: vi.fn(), findById: vi.fn(), countDocuments: vi.fn(), aggregate: vi.fn() },
}));
vi.mock("../../../models/RAG.model.js", () => ({ KnowledgeBase: { deleteMany: vi.fn() } }));
vi.mock("../../../models/Subscription.model.js", () => ({
    Subscription: { updateMany: vi.fn(), create: vi.fn(), findOne: vi.fn() },
}));
vi.mock("../../../models/SubscriptionPackage.model.js", () => ({
    SubscriptionPackage: { findById: vi.fn() },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: { sendNotification: vi.fn(async () => ({})) },
}));
vi.mock("../../../config/socket.js", () => ({
    disconnectUser: vi.fn(),
}));

const { User } = await import("../../../models/User.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const Payment = (await import("../../../models/Payment.model.js")).default;
const { AIAnalysis } = await import("../../../models/AIAnalysis.model.js");
const { Subscription } = await import("../../../models/Subscription.model.js");
const { SubscriptionPackage } = await import("../../../models/SubscriptionPackage.model.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { disconnectUser } = await import("../../../config/socket.js");
const { AdminService } = await import("../../../services/admin.service.js");

const USER_ID = "507f1f77bcf86cd799439011";
const ADMIN_ID = "507f1f77bcf86cd799439099";
const COACH_ID = "507f1f77bcf86cd799439033";

describe("AdminService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    describe("getSummary", () => {
        it("returns platform stats and enriched recent activity", async () => {
            User.countDocuments
                .mockResolvedValueOnce(100)  // total
                .mockResolvedValueOnce(10)   // coaches
                .mockResolvedValueOnce(85);  // customers
            Payment.aggregate.mockResolvedValue([{ total: 5000 }]);
            Payment.find.mockReturnValue(mockQuery([
                { amount: 50, userId: { username: "jane", profile: { fullName: "Jane" } } },
            ]));
            User.find.mockReturnValue(mockQuery([
                { email: "new@t.dev", username: "newbie", profile: null },
            ]));

            const summary = await AdminService.getSummary();

            expect(summary.stats).toEqual({
                totalUsers: 100, totalCoaches: 10, totalCustomers: 85, totalRevenue: 5000,
            });
            expect(summary.recentActivity.payments[0].userId.fullName).toBe("Jane");
            expect(summary.recentActivity.users[0].fullName).toBe("newbie");
        });

        it("defaults revenue to 0 when there are no completed payments", async () => {
            User.countDocuments.mockResolvedValue(0);
            Payment.aggregate.mockResolvedValue([]);
            Payment.find.mockReturnValue(mockQuery([]));
            User.find.mockReturnValue(mockQuery([]));

            const summary = await AdminService.getSummary();
            expect(summary.stats.totalRevenue).toBe(0);
        });
    });

    describe("getAllUsers", () => {
        const makeUserDoc = (id, username, profile) => ({
            profile,
            toObject: () => ({ _id: id, username, profile }),
        });

        it("filters by role and search, then enriches with coach info", async () => {
            Profile.find.mockReturnValue(mockQuery([{ userId: "u5" }]));
            const coachProfile = { coachId: { toString: () => COACH_ID } };
            User.paginate.mockResolvedValue({
                docs: [makeUserDoc("u1", "jane", coachProfile)],
                totalDocs: 1,
            });
            User.find.mockReturnValue(mockQuery([
                { _id: { toString: () => COACH_ID }, email: "c@t.dev", username: "coach", profile: { fullName: "Coach" } },
            ]));

            const result = await AdminService.getAllUsers({ role: "Customer", search: "jane" });

            const filter = User.paginate.mock.calls[0][0];
            expect(filter.role).toBe("Customer");
            expect(filter.$or).toHaveLength(3);
            expect(result.docs[0].coachId).toMatchObject({ fullName: "Coach", email: "c@t.dev" });
        });

        it("returns null coachId when the user has no coach", async () => {
            User.paginate.mockResolvedValue({ docs: [makeUserDoc("u1", "solo", null)], totalDocs: 1 });
            User.find.mockReturnValue(mockQuery([]));

            const result = await AdminService.getAllUsers({});
            expect(result.docs[0].coachId).toBeNull();
            expect(result.docs[0].fullName).toBe("solo");
        });
    });

    describe("getUserById", () => {
        it("throws 404 when missing", async () => {
            User.findById.mockReturnValue(mockQuery(null));
            await expect(AdminService.getUserById("ghost")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("flattens profile fields and resolves the coach", async () => {
            User.findById
                .mockReturnValueOnce(mockQuery({
                    _id: "u1", username: "jane",
                    profile: { fullName: "Jane", phoneNumber: "0100", coachId: COACH_ID, addresses: [] },
                }))
                .mockReturnValueOnce(mockQuery({
                    _id: COACH_ID, email: "c@t.dev", username: "coach", profile: { fullName: "Coach" },
                }));

            const user = await AdminService.getUserById("u1");

            expect(user).toMatchObject({
                fullName: "Jane",
                phoneNumber: "0100",
                coachId: expect.objectContaining({ fullName: "Coach", username: "coach" }),
            });
        });
    });

    describe("updateUserStatus", () => {
        const makeUser = (overrides = {}) => ({
            isRestricted: false,
            isDeleted: false,
            save: vi.fn(async () => {}),
            ...overrides,
        });

        it("throws 404 when the user is missing", async () => {
            User.findById.mockReturnValue(mockQuery(null));
            await expect(AdminService.updateUserStatus("ghost", {}, ADMIN_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("notifies and disconnects on new restriction", async () => {
            const user = makeUser();
            User.findById.mockReturnValue(mockQuery(user));

            await AdminService.updateUserStatus(USER_ID, { isRestricted: true, restrictionReason: "Spam" }, ADMIN_ID);

            expect(user.save).toHaveBeenCalled();
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                USER_ID, ADMIN_ID, "USER_RESTRICTED",
                expect.any(String), expect.stringContaining("Spam")
            );
            expect(disconnectUser).toHaveBeenCalledWith(USER_ID);
        });

        it("notifies and disconnects on new deactivation", async () => {
            const user = makeUser();
            User.findById.mockReturnValue(mockQuery(user));

            await AdminService.updateUserStatus(USER_ID, { isDeleted: true }, ADMIN_ID);

            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                USER_ID, ADMIN_ID, "USER_DEACTIVATED", expect.any(String), expect.any(String)
            );
            expect(disconnectUser).toHaveBeenCalledWith(USER_ID);
        });

        it("does not re-notify when the user was already restricted", async () => {
            const user = makeUser({ isRestricted: true });
            User.findById.mockReturnValue(mockQuery(user));

            await AdminService.updateUserStatus(USER_ID, { isRestricted: true }, ADMIN_ID);

            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
            expect(disconnectUser).not.toHaveBeenCalled();
        });

        it("unrestricting sends no notification", async () => {
            const user = makeUser({ isRestricted: true });
            User.findById.mockReturnValue(mockQuery(user));

            await AdminService.updateUserStatus(USER_ID, { isRestricted: false }, ADMIN_ID);

            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
        });
    });

    describe("hardDeleteUser", () => {
        it("throws 404 when the user is missing", async () => {
            User.findById.mockResolvedValue(null);
            await expect(AdminService.hardDeleteUser(USER_ID, "any", ADMIN_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("throws 400 when the confirmation text does not match the username", async () => {
            User.findById.mockResolvedValue({ username: "jane", role: "Customer" });
            await expect(AdminService.hardDeleteUser(USER_ID, "wrong", ADMIN_ID)).rejects.toMatchObject({ statusCode: 400 });
            expect(User.deleteOne).not.toHaveBeenCalled();
        });

        it("refuses to hard-delete admin accounts", async () => {
            User.findById.mockResolvedValue({ username: "root", role: "Admin" });
            await expect(AdminService.hardDeleteUser(USER_ID, "root", ADMIN_ID)).rejects.toMatchObject({ statusCode: 403 });
        });

        it("refuses self-deletion", async () => {
            User.findById.mockResolvedValue({ username: "me", role: "Customer" });
            await expect(AdminService.hardDeleteUser(ADMIN_ID, "me", ADMIN_ID)).rejects.toMatchObject({ statusCode: 403 });
        });

        it("cascades all owned data, deletes the user, and disconnects the socket", async () => {
            User.findById.mockResolvedValue({ username: "jane", role: "Customer" });
            User.deleteOne.mockResolvedValue({});

            await AdminService.hardDeleteUser(USER_ID, "jane", ADMIN_ID);

            expect(Profile.deleteOne).toHaveBeenCalled();
            expect(Payment.deleteMany).toHaveBeenCalled();
            expect(User.deleteOne).toHaveBeenCalled();
            expect(disconnectUser).toHaveBeenCalledWith(USER_ID);
        });
    });

    describe("getAllPayments", () => {
        it("paginates with a status filter and enriches names", async () => {
            const query = mockQuery([
                {
                    amount: 50,
                    userId: { username: "jane", profile: { fullName: "Jane" } },
                    coachId: { username: "coach", profile: null },
                },
            ]);
            Payment.find.mockReturnValue(query);
            Payment.countDocuments.mockResolvedValue(21);

            const result = await AdminService.getAllPayments({ page: 2, limit: 10, status: "completed" });

            expect(Payment.find).toHaveBeenCalledWith({ status: "completed" });
            expect(query.skip).toHaveBeenCalledWith(10);
            expect(result.payments[0].userId.fullName).toBe("Jane");
            expect(result.payments[0].coachId.fullName).toBe("coach");
            expect(result.pagination).toEqual({ total: 21, page: 2, limit: 10, pages: 3 });
        });
    });

    describe("getAllCoaches", () => {
        it("enriches coaches with client counts and revenue", async () => {
            User.paginate.mockResolvedValue({
                docs: [{
                    toObject: () => ({ _id: COACH_ID, username: "coach", profile: { fullName: "Coach" } }),
                }],
                totalDocs: 1,
            });
            Profile.aggregate.mockResolvedValue([{ _id: { toString: () => COACH_ID }, count: 4 }]);
            Payment.aggregate.mockResolvedValue([{ _id: { toString: () => COACH_ID }, total: 900 }]);

            const result = await AdminService.getAllCoaches({});

            expect(User.paginate.mock.calls[0][0]).toEqual({ role: "Coach" });
            expect(result.docs[0]).toMatchObject({ fullName: "Coach", clientCount: 4, totalRevenue: 900 });
        });
    });

    describe("getCoachById", () => {
        it("throws 404 for non-coaches", async () => {
            User.findOne.mockReturnValue(mockQuery(null));
            await expect(AdminService.getCoachById(COACH_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("returns coach details with stats", async () => {
            User.findOne.mockReturnValue(mockQuery({ _id: COACH_ID, username: "coach", profile: { fullName: "Coach" } }));
            Profile.countDocuments.mockResolvedValue(6);
            Payment.aggregate.mockResolvedValue([{ total: 1200 }]);
            const { AdherenceScore } = await import("../../../models/Score.model.js");
            AdherenceScore.aggregate.mockResolvedValue([{ avgWorkout: 70, avgNutrition: 80 }]);

            const coach = await AdminService.getCoachById(COACH_ID);

            expect(coach).toMatchObject({
                fullName: "Coach",
                clientCount: 6,
                totalRevenue: 1200,
                averageAdherence: 75,
            });
        });
    });

    describe("updateCoachStatus", () => {
        it("throws 404 when no coach matches", async () => {
            User.findOne.mockReturnValue(mockQuery(null));
            await expect(AdminService.updateCoachStatus(COACH_ID, {}, ADMIN_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("notifies and disconnects on new restriction", async () => {
            const coach = { isRestricted: false, isDeleted: false, save: vi.fn(async () => {}) };
            User.findOne.mockReturnValue(mockQuery(coach));

            await AdminService.updateCoachStatus(COACH_ID, { isRestricted: true }, ADMIN_ID);

            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                COACH_ID, ADMIN_ID, "USER_RESTRICTED", expect.any(String), expect.any(String)
            );
            expect(disconnectUser).toHaveBeenCalledWith(COACH_ID);
        });
    });

    describe("getRevenueStats", () => {
        it("groups completed payments by the requested period", async () => {
            Payment.aggregate.mockResolvedValue([
                { _id: "2026-06", revenue: 300, transactions: 6 },
                { _id: "2026-07", revenue: 500, transactions: 9 },
            ]);

            const stats = await AdminService.getRevenueStats("monthly");

            expect(stats).toEqual([
                { period: "2026-06", revenue: 300, transactions: 6 },
                { period: "2026-07", revenue: 500, transactions: 9 },
            ]);
            const pipeline = Payment.aggregate.mock.calls[0][0];
            expect(pipeline[0]).toEqual({ $match: { status: "completed" } });
            expect(pipeline[1].$group._id.$dateToString.format).toBe("%Y-%m");
        });

        it("uses a daily format for period=daily", async () => {
            Payment.aggregate.mockResolvedValue([]);
            await AdminService.getRevenueStats("daily");
            expect(Payment.aggregate.mock.calls[0][0][1].$group._id.$dateToString.format).toBe("%Y-%m-%d");
        });
    });

    describe("getUserGrowthStats", () => {
        it("pivots per-period role counts into rows", async () => {
            User.aggregate.mockResolvedValue([
                { _id: { period: "2026-06", role: "Customer" }, count: 8 },
                { _id: { period: "2026-06", role: "Coach" }, count: 2 },
                { _id: { period: "2026-07", role: "Admin" }, count: 1 },
            ]);

            const stats = await AdminService.getUserGrowthStats("monthly");

            expect(stats).toEqual([
                { period: "2026-06", customers: 8, coaches: 2, total: 10 },
                { period: "2026-07", customers: 0, coaches: 0, total: 1 },
            ]);
        });
    });

    describe("manualAssignSubscription", () => {
        it("throws 404 when the customer is missing", async () => {
            User.findById.mockResolvedValue(null);
            await expect(
                AdminService.manualAssignSubscription({ customerId: USER_ID, coachId: COACH_ID })
            ).rejects.toMatchObject({ statusCode: 404 });
        });

        it("throws 404 when the coach is missing", async () => {
            User.findById.mockResolvedValue({ _id: USER_ID });
            User.findOne.mockResolvedValue(null);
            await expect(
                AdminService.manualAssignSubscription({ customerId: USER_ID, coachId: COACH_ID })
            ).rejects.toMatchObject({ statusCode: 404 });
        });

        it("expires old subscriptions, creates the new one, links the profile, and notifies both", async () => {
            User.findById.mockResolvedValue({ _id: USER_ID, username: "jane" });
            User.findOne.mockResolvedValue({ _id: COACH_ID, username: "coach" });
            SubscriptionPackage.findById.mockResolvedValue({ title: "Gold", durationDays: 60 });
            Subscription.updateMany.mockResolvedValue({});
            const sub = { _id: "sub1" };
            Subscription.create.mockResolvedValue(sub);
            Profile.findOneAndUpdate.mockResolvedValue({});

            const result = await AdminService.manualAssignSubscription({
                customerId: USER_ID, coachId: COACH_ID, packageId: "pkg1",
            });

            expect(result).toBe(sub);
            expect(Subscription.updateMany).toHaveBeenCalledWith(
                { customerId: USER_ID, status: "active" },
                { $set: { status: "expired" } }
            );
            expect(Subscription.create).toHaveBeenCalledWith(expect.objectContaining({
                customerId: USER_ID, coachId: COACH_ID, packageId: "pkg1", status: "active",
            }));
            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: USER_ID },
                { $set: { coachId: COACH_ID, subscriptionStatus: "active", subscriptionPlan: "Gold" } },
                { upsert: true }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledTimes(2);
        });

        it("falls back to a manual plan when no package is given", async () => {
            User.findById.mockResolvedValue({ _id: USER_ID, username: "jane" });
            User.findOne.mockResolvedValue({ _id: COACH_ID, username: "coach" });
            Subscription.updateMany.mockResolvedValue({});
            Subscription.create.mockResolvedValue({ _id: "sub1" });
            Profile.findOneAndUpdate.mockResolvedValue({});

            await AdminService.manualAssignSubscription({ customerId: USER_ID, coachId: COACH_ID, durationDays: 15 });

            expect(SubscriptionPackage.findById).not.toHaveBeenCalled();
            expect(Profile.findOneAndUpdate.mock.calls[0][1].$set.subscriptionPlan).toBe("Manual / Free Coaching");
        });
    });

    describe("transferSubscription", () => {
        it("throws 404 when there is no active subscription", async () => {
            User.findById.mockResolvedValue({ _id: USER_ID });
            User.findOne.mockResolvedValue({ _id: COACH_ID });
            Subscription.findOne.mockResolvedValue(null);
            await expect(AdminService.transferSubscription(USER_ID, COACH_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("moves the subscription to the new coach and notifies all three parties", async () => {
            User.findById.mockResolvedValue({ _id: USER_ID, username: "jane" });
            User.findOne.mockResolvedValue({ _id: COACH_ID, username: "newcoach" });
            const activeSub = { coachId: "old-coach", save: vi.fn(async () => {}) };
            Subscription.findOne.mockResolvedValue(activeSub);
            Profile.findOneAndUpdate.mockResolvedValue({});

            const result = await AdminService.transferSubscription(USER_ID, COACH_ID);

            expect(result).toBe(activeSub);
            expect(activeSub.coachId).toBe(COACH_ID);
            expect(activeSub.save).toHaveBeenCalled();
            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: USER_ID },
                { $set: { coachId: COACH_ID } }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledTimes(3);
        });
    });

    describe("cancelSubscription", () => {
        it("throws 404 when there is no active subscription", async () => {
            User.findById.mockResolvedValue({ _id: USER_ID });
            Subscription.findOne.mockResolvedValue(null);
            await expect(AdminService.cancelSubscription(USER_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("cancels the subscription, unlinks the coach, and notifies both parties", async () => {
            User.findById.mockResolvedValue({ _id: USER_ID, username: "jane" });
            const activeSub = { coachId: COACH_ID, status: "active", save: vi.fn(async () => {}) };
            Subscription.findOne.mockResolvedValue(activeSub);
            Profile.findOneAndUpdate.mockResolvedValue({});

            const result = await AdminService.cancelSubscription(USER_ID);

            expect(result.status).toBe("cancelled");
            expect(activeSub.save).toHaveBeenCalled();
            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: USER_ID },
                { $set: { subscriptionStatus: "cancelled" }, $unset: { coachId: 1 } }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledTimes(2);
        });
    });

    describe("getAllAnalyses", () => {
        it("filters by risk level and search, enriching with customer info", async () => {
            Profile.find.mockReturnValue(mockQuery([{ userId: { toString: () => "u1" } }]));
            User.find
                .mockReturnValueOnce(mockQuery([{ _id: { toString: () => "u2" } }])) // search matches
                .mockReturnValueOnce(mockQuery([
                    { _id: { toString: () => "u1" }, email: "j@t.dev", username: "jane", profile: { fullName: "Jane" } },
                ]));
            AIAnalysis.paginate.mockResolvedValue({
                docs: [{ _id: "a1", userId: { toString: () => "u1" } }],
                totalDocs: 1,
            });

            const result = await AdminService.getAllAnalyses({ riskLevel: "high", search: "jane" });

            const filter = AIAnalysis.paginate.mock.calls[0][0];
            expect(filter.riskLevel).toBe("high");
            expect(filter.userId.$in).toEqual(["u1", "u2"]);
            expect(result.docs[0].customer).toMatchObject({ fullName: "Jane", email: "j@t.dev" });
        });

        it("marks customer null when the user no longer exists", async () => {
            AIAnalysis.paginate.mockResolvedValue({
                docs: [{ _id: "a1", userId: { toString: () => "ghost" } }],
                totalDocs: 1,
            });
            User.find.mockReturnValue(mockQuery([]));

            const result = await AdminService.getAllAnalyses({});
            expect(result.docs[0].customer).toBeNull();
        });
    });

    describe("getAnalysisById", () => {
        it("throws 404 when missing", async () => {
            AIAnalysis.findById.mockReturnValue(mockQuery(null));
            await expect(AdminService.getAnalysisById("ghost")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("attaches customer info", async () => {
            AIAnalysis.findById.mockReturnValue(mockQuery({ _id: "a1", userId: "u1" }));
            User.findById.mockReturnValue(mockQuery({ _id: "u1", email: "j@t.dev", username: "jane", profile: null }));

            const analysis = await AdminService.getAnalysisById("a1");
            expect(analysis.customer).toMatchObject({ fullName: "jane", email: "j@t.dev" });
        });
    });

    describe("getAnalysisStats", () => {
        it("returns totals, rounded average, and risk breakdown", async () => {
            AIAnalysis.countDocuments.mockResolvedValue(12);
            AIAnalysis.aggregate
                .mockResolvedValueOnce([{ avgAdherence: 76.44 }])
                .mockResolvedValueOnce([
                    { _id: "low", count: 5 },
                    { _id: "high", count: 2 },
                    { _id: "unknown", count: 99 },
                ]);

            const stats = await AdminService.getAnalysisStats();

            expect(stats).toEqual({
                totalAnalyses: 12,
                averageAdherence: 76.4,
                riskBreakdown: { low: 5, medium: 0, high: 2 },
            });
        });

        it("defaults the average to 0 with no analyses", async () => {
            AIAnalysis.countDocuments.mockResolvedValue(0);
            AIAnalysis.aggregate.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

            const stats = await AdminService.getAnalysisStats();
            expect(stats.averageAdherence).toBe(0);
        });
    });
});
