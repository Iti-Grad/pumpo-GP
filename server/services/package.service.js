import { SubscriptionPackage } from "../models/SubscriptionPackage.model.js";
import { Profile } from "../models/Profile.model.js";
import { CURRENCY } from "../models/Payment.model.js";
import { ClientService } from "./client.service.js";
import { ApiError } from "../utils/ApiError.js";

class PackageService {
    static async create({ title, description, price, durationDays }) {
        return await SubscriptionPackage.create({ title, description, price, durationDays });
    }

    static async update(packageId, data) {
        const pkg = await SubscriptionPackage.findByIdAndUpdate(packageId, { $set: data }, { new: true, runValidators: true });
        if (!pkg) throw new ApiError(404, "Package not found");
        return pkg;
    }

    /** Every package, for the coach */
    static async getAll() {
        return await SubscriptionPackage.find().sort("-isActive price");
    }

    /**
     * @description What a client can buy. The coach's WhatsApp number is only given to logged-in users.
     */
    static async getOffer({ withContact }) {
        const packages = await SubscriptionPackage.find({ isActive: true }).sort("price");
        let whatsappNumber = null;
        if (withContact) {
            const profile = await Profile.findOne({ userId: await ClientService.getCoachId() }).select("whatsappNumber").lean();
            whatsappNumber = profile?.whatsappNumber || null;
        }
        return { packages, currency: CURRENCY, whatsappNumber };
    }
}

export { PackageService };
