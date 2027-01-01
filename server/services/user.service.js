import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { StorageService } from "./storage.service.js";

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
     * @description What anyone may see about the coach, or null before the account is created
     */
    static async getCoach() {
        const coach = await User.findOne({ role: "Coach", isDeleted: { $ne: true } }).select("username").populate("profile").lean();
        if (!coach) return null;
        const { fullName, avatar, bio, experience, certifications, specializations, socialLinks } = coach.profile ?? {};
        return {
            fullName: fullName || coach.username,
            avatar: avatar ?? null,
            bio: bio ?? null,
            experience: experience ?? null,
            certifications: certifications ?? [],
            specializations: specializations ?? [],
            socialLinks: socialLinks ?? {}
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
