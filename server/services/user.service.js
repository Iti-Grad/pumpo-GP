import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";

class UserService {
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
