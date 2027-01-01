import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { AuthService } from "./auth.service.js";

/** Public registration only creates clients, so the coach's account is made by a script. */
class CoachAccountService {
    /**
     * @description Create the coach, or make a new password link if this coach already exists
     */
    static async create({ email, fullName }) {
        await User.init(); // the "only one coach" rule is a database index, so it must be ready first
        const address = email.trim().toLowerCase();
        let user = await User.findOne({ role: "Coach" });

        if (user && user.email !== address) {
            throw new ApiError(409, "A coach account already exists with another email address. There can be only one.");
        }
        if (!user) {
            if (await User.exists({ email: address })) {
                throw new ApiError(409, "This email address already belongs to a client account.");
            }
            user = await User.create({
                email: address,
                username: `coach_${address.split("@")[0]}`,
                role: "Coach",
                isEmailVerified: true,
            });
            await Profile.create({ userId: user._id, fullName: fullName.trim() });
        }
        return { user, link: await AuthService.createPasswordLink(user) };
    }
}

export { CoachAccountService };
