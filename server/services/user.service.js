import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { NotificationService } from "./notification.service.js";
import { StorageService } from "./storage.service.js";
import mongoose from "mongoose";

class UserService {
    static async updateProfile(userId, updateData) {
        const ALLOWED = ['fullName', 'phoneNumber', 'fitnessGoal', 'age', 'weight', 'height', 'gender', 'medicalConditions', 'bio'];
        const updates = {};
        for (const key of ALLOWED) {
            if (updateData[key] !== undefined) updates[key] = updateData[key];
        }

        await Profile.findOneAndUpdate(
            { userId },
            { $set: updates },
            { new: true, runValidators: true, upsert: true }
        );

        return await User.findById(userId).populate("profile");
    }

    static async unlinkCoach(userId) {
        await Profile.findOneAndUpdate(
            { userId },
            { $unset: { coachId: "" } },
            { new: true }
        );
        return await User.findById(userId).populate("profile");
    }

    static async updateAddress(userId, addressData) {
        const profile = await Profile.findOne({ userId });
        if (!profile) throw new ApiError(404, "Profile not found");

        if (addressData._id) {
            const index = profile.addresses.findIndex(addr => addr._id.toString() === addressData._id);
            if (index === -1) throw new ApiError(404, "Address not found");
            profile.addresses[index] = { ...profile.addresses[index].toObject(), ...addressData };
        } else {
            if (addressData.isDefault) {
                profile.addresses.forEach(addr => addr.isDefault = false);
            }
            profile.addresses.push(addressData);
        }

        await profile.save();
        return profile.addresses;
    }

    /**
     * @description Allow customer to request/link to a coach
     */
    static async requestCoach(userId, coachId) {
        const user = await User.findById(userId);
        if (!user) throw new ApiError(404, "User not found");
        if (user.role !== "Customer") throw new ApiError(400, "Only customers can link to a coach");

        const coach = await User.findOne({ _id: coachId, role: "Coach" });
        if (!coach) throw new ApiError(404, "Coach not found");

        const customerProfile = await Profile.findOneAndUpdate(
            { userId },
            { $set: { coachId } },
            { upsert: true, new: true }
        );

        // Notify Coach
        const displayName = customerProfile?.fullName || user.username || "Client";
        await NotificationService.sendNotification(
            coachId,
            userId,
            'COACH_LINK_REQUEST',
            'Coaching Request',
            `${displayName} requested coaching.`,
            { customerId: userId }
        );

        return await User.findById(userId).populate("profile");
    }

    /**
     * @description Public listing of all coaches with client count
     */
    static async getCoaches({ page = 1, limit = 12, search } = {}) {
        const filter = { role: "Coach" };
        if (search) {
            const matchingProfiles = await Profile.find({
                fullName: { $regex: search, $options: "i" }
            }).select("userId");
            const matchingUserIds = matchingProfiles.map(p => p.userId);
            filter.$or = [
                { _id: { $in: matchingUserIds } },
                { username: { $regex: search, $options: "i" } }
            ];
        }

        const { docs, ...pagination } = await User.paginate(filter, {
            page,
            limit,
            select: "-password -refreshToken",
            sort: "-createdAt",
            populate: { path: "profile" }
        });

        const coachIds = docs.map(c => c._id);
        const clientCounts = await Profile.aggregate([
            { $match: { coachId: { $in: coachIds } } },
            { $group: { _id: "$coachId", count: { $sum: 1 } } }
        ]);
        const clientCountMap = Object.fromEntries(clientCounts.map(r => [r._id.toString(), r.count]));

        return {
            docs: docs.map(coach => {
                const obj = coach.toObject({ virtuals: true });
                return {
                    _id: obj._id,
                    fullName: obj.profile?.fullName || obj.username,
                    avatar: obj.profile?.avatar || null,
                    fitnessGoal: obj.profile?.fitnessGoal || null,
                    clientCount: clientCountMap[obj._id.toString()] || 0,
                };
            }),
            ...pagination
        };
    }

    /**
     * @description Public single coach profile with client count
     */
    static async getCoachById(coachId) {
        if (!mongoose.Types.ObjectId.isValid(coachId)) {
            throw new ApiError(400, "Invalid coach ID");
        }

        const coach = await User.findOne({ _id: coachId, role: "Coach" })
            .select("-password -refreshToken")
            .populate("profile")
            .lean();

        if (!coach) throw new ApiError(404, "Coach not found");

        const clientCount = await Profile.countDocuments({ coachId });

        return {
            _id: coach._id,
            fullName: coach.profile?.fullName || coach.username,
            email: coach.email,
            username: coach.username,
            avatar: coach.profile?.avatar || null,
            fitnessGoal: coach.profile?.fitnessGoal || null,
            bio: coach.profile?.bio || null,
            experience: coach.profile?.experience || null,
            certifications: coach.profile?.certifications || [],
            specializations: coach.profile?.specializations || [],
            socialLinks: coach.profile?.socialLinks || {},
            age: coach.profile?.age || null,
            gender: coach.profile?.gender || null,
            clientCount,
            createdAt: coach.createdAt,
        };
    }

    /**
     * @description Upload new avatar to Supabase, update user profile, and delete old avatar if exists
     * @param {string} userId - User ID
     * @param {object} file - Multer file object
     * @returns {Promise<object>} - Updated User document populated with profile
     */
    static async uploadAvatar(userId, file) {
        if (!file) {
            throw new ApiError(400, "No file provided for avatar upload");
        }

        const user = await User.findById(userId);
        if (!user) {
            throw new ApiError(404, "User not found");
        }

        const profile = await Profile.findOne({ userId });
        if (profile && profile.avatar) {
            // Delete old avatar from storage first
            await StorageService.deleteFile("avatars", profile.avatar);
        }

        const avatarUrl = await StorageService.uploadFile("avatars", file, [
            "image/jpeg",
            "image/png",
            "image/webp"
        ]);

        await Profile.findOneAndUpdate(
            { userId },
            {
                $set: { avatar: avatarUrl },
                $setOnInsert: { fullName: user.username }
            },
            { new: true, runValidators: true, upsert: true }
        );

        return await User.findById(userId).populate("profile");
    }
}

export { UserService };
