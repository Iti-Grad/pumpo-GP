import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/User.model.js", () => ({
    User: {
        findById: vi.fn(),
        findOne: vi.fn(),
        paginate: vi.fn(),
    },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: {
        findOne: vi.fn(),
        findOneAndUpdate: vi.fn(),
        find: vi.fn(),
        aggregate: vi.fn(),
        countDocuments: vi.fn(),
    },
}));
vi.mock("../../../services/storage.service.js", () => ({
    StorageService: { uploadFile: vi.fn(), deleteFile: vi.fn() },
}));

const { User } = await import("../../../models/User.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { StorageService } = await import("../../../services/storage.service.js");
const { UserService } = await import("../../../services/user.service.js");

const VALID_ID = "507f1f77bcf86cd799439011";

describe("UserService", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("updateProfile", () => {
        it("whitelists allowed fields and upserts the profile", async () => {
            Profile.findOneAndUpdate.mockResolvedValue({});
            const populated = { _id: "u1", profile: {} };
            User.findById.mockReturnValue(mockQuery(populated));

            const result = await UserService.updateProfile("u1", {
                fullName: "Jane",
                weight: 70,
                role: "Admin",          // not allowed — must be stripped
                isRestricted: false,     // not allowed — must be stripped
            });

            expect(result).toEqual(populated);
            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: "u1" },
                { $set: { fullName: "Jane", weight: 70 } },
                { new: true, runValidators: true, upsert: true }
            );
        });
    });

    describe("updateAddress", () => {
        it("throws 404 when the profile is missing", async () => {
            Profile.findOne.mockResolvedValue(null);
            await expect(UserService.updateAddress("u1", {})).rejects.toMatchObject({ statusCode: 404 });
        });

        it("appends a new address and clears other defaults when isDefault", async () => {
            const addresses = [{ _id: "a1", isDefault: true, toObject: () => ({}) }];
            addresses.push = Array.prototype.push.bind(addresses);
            const profile = { addresses, save: vi.fn().mockResolvedValue(true) };
            Profile.findOne.mockResolvedValue(profile);

            const result = await UserService.updateAddress("u1", { city: "Cairo", isDefault: true });

            expect(addresses[0].isDefault).toBe(false);
            expect(result).toHaveLength(2);
            expect(result[1]).toMatchObject({ city: "Cairo", isDefault: true });
            expect(profile.save).toHaveBeenCalled();
        });

        it("updates an existing address by _id", async () => {
            const existing = { _id: { toString: () => "a1" }, toObject: () => ({ _id: "a1", city: "Old" }) };
            const profile = { addresses: [existing], save: vi.fn().mockResolvedValue(true) };
            Profile.findOne.mockResolvedValue(profile);

            const result = await UserService.updateAddress("u1", { _id: "a1", city: "New" });

            expect(result[0]).toMatchObject({ city: "New" });
            expect(profile.save).toHaveBeenCalled();
        });

        it("throws 404 when the target address is not found", async () => {
            const profile = { addresses: [], save: vi.fn() };
            Profile.findOne.mockResolvedValue(profile);
            await expect(UserService.updateAddress("u1", { _id: "missing" })).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("getCoaches", () => {
        const makeCoachDoc = (id, username, profile) => ({
            _id: { toString: () => id },
            toObject: () => ({ _id: id, username, profile }),
        });

        it("lists coaches with client counts", async () => {
            const docs = [makeCoachDoc("c1", "coach1", { fullName: "Coach One", avatar: "a.png" })];
            User.paginate.mockResolvedValue({ docs, totalDocs: 1, page: 1 });
            Profile.aggregate.mockResolvedValue([{ _id: { toString: () => "c1" }, count: 3 }]);

            const result = await UserService.getCoaches({});

            expect(User.paginate).toHaveBeenCalledWith(
                { role: "Coach" },
                expect.objectContaining({ select: "-password -refreshToken" })
            );
            expect(result.docs[0]).toMatchObject({ fullName: "Coach One", clientCount: 3 });
            expect(result.totalDocs).toBe(1);
        });

        it("adds a name/username $or filter when searching", async () => {
            Profile.find.mockReturnValue(mockQuery([{ userId: "c9" }]));
            User.paginate.mockResolvedValue({ docs: [] });
            Profile.aggregate.mockResolvedValue([]);

            await UserService.getCoaches({ search: "jane" });

            const filter = User.paginate.mock.calls[0][0];
            expect(filter.role).toBe("Coach");
            expect(filter.$or).toEqual([
                { _id: { $in: ["c9"] } },
                { username: { $regex: "jane", $options: "i" } },
            ]);
        });

        it("falls back to username and zero clients when profile data is missing", async () => {
            const docs = [makeCoachDoc("c2", "solo", null)];
            User.paginate.mockResolvedValue({ docs });
            Profile.aggregate.mockResolvedValue([]);

            const result = await UserService.getCoaches({});
            expect(result.docs[0]).toMatchObject({ fullName: "solo", avatar: null, clientCount: 0 });
        });
    });

    describe("getCoachById", () => {
        it("throws 400 for a malformed id", async () => {
            await expect(UserService.getCoachById("not-an-objectid")).rejects.toMatchObject({ statusCode: 400 });
            expect(User.findOne).not.toHaveBeenCalled();
        });

        it("throws 404 when the coach does not exist", async () => {
            User.findOne.mockReturnValue(mockQuery(null));
            await expect(UserService.getCoachById(VALID_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("returns the public coach shape with client count", async () => {
            User.findOne.mockReturnValue(mockQuery({
                _id: VALID_ID,
                username: "coach",
                email: "c@t.dev",
                profile: { fullName: "Coach", certifications: ["cpt"] },
                createdAt: "2026-01-01",
            }));
            Profile.countDocuments.mockResolvedValue(5);

            const result = await UserService.getCoachById(VALID_ID);

            expect(User.findOne).toHaveBeenCalledWith({ _id: VALID_ID, role: "Coach" });
            expect(result).toMatchObject({
                fullName: "Coach",
                email: "c@t.dev",
                certifications: ["cpt"],
                clientCount: 5,
            });
        });
    });

    describe("uploadAvatar", () => {
        const file = { originalname: "a.png", mimetype: "image/png" };

        it("throws 400 without a file", async () => {
            await expect(UserService.uploadAvatar("u1", null)).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 404 when the user does not exist", async () => {
            User.findById.mockResolvedValue(null);
            await expect(UserService.uploadAvatar("u1", file)).rejects.toMatchObject({ statusCode: 404 });
        });

        it("deletes the old avatar, uploads the new one, and updates the profile", async () => {
            const user = { _id: "u1", username: "jane" };
            const populated = { _id: "u1", profile: { avatar: "new.png" } };
            User.findById
                .mockResolvedValueOnce(user)
                .mockReturnValueOnce(mockQuery(populated));
            Profile.findOne.mockResolvedValue({ avatar: "https://cdn/avatars/old.png" });
            StorageService.uploadFile.mockResolvedValue("https://cdn/avatars/new.png");
            Profile.findOneAndUpdate.mockResolvedValue({});

            const result = await UserService.uploadAvatar("u1", file);

            expect(StorageService.deleteFile).toHaveBeenCalledWith("avatars", "https://cdn/avatars/old.png");
            expect(StorageService.uploadFile).toHaveBeenCalledWith("avatars", file, ["image/jpeg", "image/png", "image/webp"]);
            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: "u1" },
                {
                    $set: { avatar: "https://cdn/avatars/new.png" },
                    $setOnInsert: { fullName: "jane" },
                },
                { new: true, runValidators: true, upsert: true }
            );
            expect(result).toEqual(populated);
        });

        it("skips old-avatar deletion when none exists", async () => {
            User.findById
                .mockResolvedValueOnce({ _id: "u1", username: "jane" })
                .mockReturnValueOnce(mockQuery({}));
            Profile.findOne.mockResolvedValue(null);
            StorageService.uploadFile.mockResolvedValue("https://cdn/avatars/new.png");
            Profile.findOneAndUpdate.mockResolvedValue({});

            await UserService.uploadAvatar("u1", file);
            expect(StorageService.deleteFile).not.toHaveBeenCalled();
        });
    });
});
