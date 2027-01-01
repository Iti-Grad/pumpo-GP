import { AdherenceScore } from "../models/Score.model.js";

class ScoreService {
    static async getScores(filter = {}) {
        return await AdherenceScore.find(filter).sort("-weekStartDate").lean();
    }
}

export { ScoreService };
