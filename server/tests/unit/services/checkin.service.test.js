import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/CheckIn.model.js", () => ({
    CheckIn: {
        findOne: vi.fn(),
        create: vi.fn(),
        paginate: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn() },
}));
vi.mock("../../../models/AIAnalysis.model.js", () => ({
    AIAnalysis: { deleteMany: vi.fn() },
}));
vi.mock("../../../models/Score.model.js", () => ({
    AdherenceScore: { deleteMany: vi.fn() },
}));
vi.mock("../../../services/analysis/analysis.service.js", () => ({
    AnalysisService: { generateCheckinAnalysis: vi.fn(async () => ({})) },
}));

const { CheckIn } = await import("../../../models/CheckIn.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { AIAnalysis } = await import("../../../models/AIAnalysis.model.js");
const { AdherenceScore } = await import("../../../models/Score.model.js");
const { AnalysisService } = await import("../../../services/analysis/analysis.service.js");
const { CheckInService } = await import("../../../services/checkin.service.js");

describe("CheckInService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("submitCheckin", () => {
        const userId = "user123";
        const data = { weight: 80, energyLevel: 4, mood: "good", notes: "n", progressPhotoId: "p1" };

        it("creates a check-in with the profile's coachId and syncs weight", async () => {
            const profile = { coachId: "coach1", weight: 85, save: vi.fn().mockResolvedValue(true) };
            Profile.findOne.mockResolvedValue(profile);
            CheckIn.findOne.mockResolvedValue(null);
            const created = { _id: "chk1", userId, coachId: "coach1" };
            CheckIn.create.mockResolvedValue(created);

            const result = await CheckInService.submitCheckin(userId, data);

            expect(result).toBe(created);
            expect(CheckIn.create).toHaveBeenCalledWith(
                expect.objectContaining({ userId, coachId: "coach1", weight: 80, mood: "good" })
            );
            expect(profile.weight).toBe(80);
            expect(profile.save).toHaveBeenCalled();
            expect(AnalysisService.generateCheckinAnalysis).toHaveBeenCalledWith("chk1");
        });

        it("throws 400 when a check-in already exists for this week", async () => {
            Profile.findOne.mockResolvedValue(null);
            CheckIn.findOne.mockResolvedValue({ _id: "existing" });

            await expect(CheckInService.submitCheckin(userId, data)).rejects.toMatchObject({
                statusCode: 400,
            });
            expect(CheckIn.create).not.toHaveBeenCalled();
        });

        it("uses null coachId when the user has no profile", async () => {
            Profile.findOne.mockResolvedValue(null);
            CheckIn.findOne.mockResolvedValue(null);
            CheckIn.create.mockResolvedValue({ _id: "chk2" });

            await CheckInService.submitCheckin(userId, data);

            expect(CheckIn.create).toHaveBeenCalledWith(expect.objectContaining({ coachId: null }));
        });
    });

    describe("getCheckins", () => {
        it("paginates with numeric page/limit and week sort", async () => {
            const paged = { docs: [], totalDocs: 0 };
            CheckIn.paginate.mockResolvedValue(paged);

            const result = await CheckInService.getCheckins({ userId: "u1" }, { page: "2", limit: "5" });

            expect(result).toBe(paged);
            expect(CheckIn.paginate).toHaveBeenCalledWith(
                { userId: "u1" },
                expect.objectContaining({ page: 2, limit: 5, sort: { weekStartDate: -1 } })
            );
        });

        it("defaults to page 1 / limit 10", async () => {
            CheckIn.paginate.mockResolvedValue({});
            await CheckInService.getCheckins();
            expect(CheckIn.paginate).toHaveBeenCalledWith(
                {},
                expect.objectContaining({ page: 1, limit: 10 })
            );
        });
    });

    describe("getCheckinById", () => {
        it("returns the populated check-in", async () => {
            const checkin = { _id: "chk1" };
            CheckIn.findById.mockReturnValue(mockQuery(checkin));

            const result = await CheckInService.getCheckinById("chk1");
            expect(result).toEqual(checkin);
            expect(CheckIn.findById).toHaveBeenCalledWith("chk1");
        });

        it("throws 404 when not found", async () => {
            CheckIn.findById.mockReturnValue(mockQuery(null));
            await expect(CheckInService.getCheckinById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updateCheckin", () => {
        it("updates with validators and returns the new doc", async () => {
            const updated = { _id: "chk1", weight: 82 };
            CheckIn.findByIdAndUpdate.mockResolvedValue(updated);

            const result = await CheckInService.updateCheckin("chk1", { weight: 82 });

            expect(result).toBe(updated);
            expect(CheckIn.findByIdAndUpdate).toHaveBeenCalledWith(
                "chk1",
                { $set: { weight: 82 } },
                { new: true, runValidators: true }
            );
        });

        it("throws 404 when not found", async () => {
            CheckIn.findByIdAndUpdate.mockResolvedValue(null);
            await expect(CheckInService.updateCheckin("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deleteCheckin", () => {
        it("deletes the check-in and cascades analysis/score removal", async () => {
            CheckIn.findByIdAndDelete.mockResolvedValue({ _id: "chk1" });
            AIAnalysis.deleteMany.mockResolvedValue({});
            AdherenceScore.deleteMany.mockResolvedValue({});

            await CheckInService.deleteCheckin("chk1");

            expect(AIAnalysis.deleteMany).toHaveBeenCalledWith({ checkInId: "chk1" });
            expect(AdherenceScore.deleteMany).toHaveBeenCalledWith({ checkInId: "chk1" });
        });

        it("throws 404 and skips cascade when not found", async () => {
            CheckIn.findByIdAndDelete.mockResolvedValue(null);
            await expect(CheckInService.deleteCheckin("nope")).rejects.toMatchObject({ statusCode: 404 });
            expect(AIAnalysis.deleteMany).not.toHaveBeenCalled();
        });
    });
});
