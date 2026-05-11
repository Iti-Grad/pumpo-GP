import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";

class UserService {
    static async getProfile(userId) {
        const user = await User.findById(userId).select("-password -refreshToken").lean();
        if (!user) throw new ApiError(404, "User not found");
        return user;
    }

    static async updateProfile(userId, updateData) {
        const user = await User.findByIdAndUpdate(
            userId,
            {
                $set: {
                    fullName: updateData.fullName,
                    phoneNumber: updateData.phoneNumber
                }
            },
            { new: true, runValidators: true }
        ).select("-password -refreshToken");

        return user;
    }

    static async updateAddress(userId, addressData) {
        const user = await User.findById(userId);
        if (!user) throw new ApiError(404, "User not found");

        if (addressData._id) {
            const index = user.addresses.findIndex(addr => addr._id.toString() === addressData._id);
            if (index === -1) throw new ApiError(404, "Address not found");
            user.addresses[index] = { ...user.addresses[index].toObject(), ...addressData };
        } else {
            if (addressData.isDefault) {
                user.addresses.forEach(addr => addr.isDefault = false);
            }
            user.addresses.push(addressData);
        }

        await user.save();
        return user.addresses;
    }

    /**
     * @description Get all users for admin dashboard
     */
    static async getAllUsersAdmin() {
        // We use .find() without select("-isDeleted") by explicitly selecting it if needed
        // Or just let the default 'select: false' work for regular users, but here we want to see them.
        return await User.find({}).select("+isDeleted").sort("-createdAt").lean();
    }

    /**
     * @description Update user status (Soft Delete, Restrict, Unrestrict)
     */
    static async updateUserStatusAdmin(userId, { isDeleted, isRestricted, restrictionReason }) {
        const user = await User.findById(userId).select("+isDeleted");
        if (!user) throw new ApiError(404, "User not found");

        if (isDeleted !== undefined) user.isDeleted = isDeleted;
        if (isRestricted !== undefined) user.isRestricted = isRestricted;
        if (restrictionReason !== undefined) user.restrictionReason = restrictionReason;

        await user.save();
        return user;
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

        user.coachId = coachId;
        await user.save({ validateBeforeSave: false });
        return user;
    }
}

export { UserService };
