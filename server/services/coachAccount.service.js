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

    /**
     * @description Free hosting has no terminal, so COACH_EMAIL and COACH_NAME create the coach when the server starts.
     * Each start shows a new password link in the logs until the coach has a way to sign in.
     */
    static async createFromSettings({ COACH_EMAIL: email, COACH_NAME: fullName } = process.env) {
        if (!email?.trim() || !fullName?.trim()) return null;
        try {
            const coach = await User.findOne({ role: "Coach" }).select("+password");
            if (coach?.password || coach?.googleId) return null;
            const { link } = await this.create({ email, fullName });
            console.log(`Coach account ready. Open this link within 1 hour to choose the password:\n${link}`);
            return link;
        } catch (error) {
            console.error("❌ The coach account could not be created:", error.message);
            return null;
        }
    }
}

export { CoachAccountService };
