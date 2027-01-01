import { CheckIn } from "../models/CheckIn.model.js";
import { Profile } from "../models/Profile.model.js";
import { AIAnalysis } from "../models/AIAnalysis.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { AnalysisService } from "./analysis/analysis.service.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { ApiError } from "../utils/ApiError.js";

class CheckInService {
    /** A check-in may only show photos that belong to the same client. */
    static async assertOwnPhoto(userId, progressPhotoId) {
        if (!progressPhotoId) return;
        if (!(await ProgressPhoto.exists({ _id: progressPhotoId, userId }))) {
            throw new ApiError(403, "This progress photo does not belong to this client");
        }
    }

    /**
     * @description Submit weekly client check-in, update biometrics, and trigger async AI analysis
     */
    static async submitCheckin(userId, data) {
        const { weight, energyLevel, mood, notes, progressPhotoId } = data;
        await this.assertOwnPhoto(userId, progressPhotoId);

        // Fetch client profile to obtain assigned coachId
        const clientProfile = await Profile.findOne({ userId });
        const coachId = clientProfile?.coachId || null;

        // Normalize weekStartDate to current week's Monday at 00:00:00 UTC
        const today = new Date();
        const day = today.getDay();
        const diff = today.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        const weekStartDate = new Date(today.setDate(diff));
        weekStartDate.setUTCHours(0, 0, 0, 0);

        // Check if check-in already submitted for this week to prevent duplicates
        const existingCheckin = await CheckIn.findOne({ userId, weekStartDate });
        if (existingCheckin) {
            throw new ApiError(400, "Weekly check-in already submitted for this week");
        }

        // 1. Save raw Check-In document
        const checkin = await CheckIn.create({
            userId,
            coachId,
            weekStartDate,
            weight,
            energyLevel,
            mood,
            notes,
            progressPhotoId
        });

        // 2. Sync weight to customer Profile biometrics
        if (clientProfile) {
            clientProfile.weight = weight;
            await clientProfile.save();
        }

        // 3. Trigger asynchronous AI Analysis generation
        // Run in background so request does not block the customer
        AnalysisService.generateCheckinAnalysis(checkin._id)
            .then(analysis => console.log(`🚀 Automated weekly AI analysis created for CheckIn: ${checkin._id}`))
            .catch(err => console.error(`⚠️ Weekly AI analysis generation failed for CheckIn: ${checkin._id}. Error:`, err.message));

        return checkin;
    }

    /**
     * @description Fetch check-ins with pagination
     */
    static async getCheckins(filter = {}, options = {}) {
        const { page = 1, limit = 10 } = options;
        return await CheckIn.paginate(filter, {
            page: Number(page),
            limit: Number(limit),
            sort: { weekStartDate: -1 },
            populate: [
                { path: "progressPhotoId" },
                { path: "userId", select: "fullName username" }
            ],
            lean: true
        });
    }

    /**
     * @description Retrieve a check-in by ID
     */
    static async getCheckinById(id) {
        const checkin = await CheckIn.findById(id)
            .populate("progressPhotoId")
            .populate("userId", "fullName username")
            .lean();
            
        if (!checkin) throw new ApiError(404, "Check-in not found");
        return checkin;
    }

    /**
     * @description Update check-in record
     */
    static async updateCheckin(id, data) {
        if (data.progressPhotoId) {
            const existing = await CheckIn.findById(id).select("userId").lean();
            if (!existing) throw new ApiError(404, "Check-in not found");
            await this.assertOwnPhoto(existing.userId, data.progressPhotoId);
        }
        const checkin = await CheckIn.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!checkin) throw new ApiError(404, "Check-in not found");
        return checkin;
    }

    /**
     * @description Delete check-in along with cascade removals
     */
    static async deleteCheckin(id) {
        const checkin = await CheckIn.findByIdAndDelete(id);
        if (!checkin) throw new ApiError(404, "Check-in not found");

        // Cascading deletes
        await Promise.all([
            AIAnalysis.deleteMany({ checkInId: id }),
            AdherenceScore.deleteMany({ checkInId: id })
        ]);

        return checkin;
    }
}

export { CheckInService };
