import { ApiError } from "../../utils/ApiError.js";

const MESSAGES = {
    AI_OFF: [403, "AI is switched off"],
    AI_TEST_ONLY: [403, "AI is in test mode, so it only works for clients marked as test clients"],
    AI_SETUP: [502, "The AI service refused the request. Check the AI settings on the server"],
    AI_LIMIT: [429, "The AI service has reached its limit. Try again later"],
    AI_UNAVAILABLE: [502, "The AI service is not available now. Try again later"],
    AI_BAD_ANSWER: [502, "The AI gave an answer that cannot be used. Try again"]
};

/** The code and message go to the coach. The detail is only for the server's log. */
export class AiError extends ApiError {
    constructor(code, detail = "") {
        const [status, message] = MESSAGES[code];
        super(status, message, [{ code }]);
        this.code = code;
        this.detail = detail;
    }
}
