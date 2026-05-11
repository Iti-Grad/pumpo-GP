import { AdherenceScore } from "../models/Score.model.js";
import { ApiError } from "../utils/ApiError.js";

class ScoreService {
    static async createScore(data) {
        return await AdherenceScore.create(data);
    }

    static async getScores(filter = {}) {
        return await AdherenceScore.find(filter).sort("-weekStartDate").lean();
    }

    static async getScoreById(id) {
        const score = await AdherenceScore.findById(id).lean();
        if (!score) throw new ApiError(404, "Adherence score not found");
        return score;
    }

    static async updateScore(id, data) {
        const score = await AdherenceScore.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!score) throw new ApiError(404, "Adherence score not found");
        return score;
    }
}

export { ScoreService };
