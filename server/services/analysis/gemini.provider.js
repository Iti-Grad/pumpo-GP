import { AiError } from "./aiError.js";

/** Asks Google Gemini directly. It needs only a key, so it works on a small server. */
export const askGemini = async (prompt, { json, signal }) => {
    const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        // In a header and not in the address, because addresses end up in logs
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            ...(json && { generationConfig: { responseMimeType: "application/json" } })
        }),
        signal
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const reason = data?.error?.message || "no reason given";
        if (response.status === 429) throw new AiError("AI_LIMIT", reason);
        if ([400, 401, 403, 404].includes(response.status)) throw new AiError("AI_SETUP", `HTTP ${response.status} for ${model}: ${reason}`);
        throw new AiError("AI_UNAVAILABLE", `HTTP ${response.status}: ${reason}`);
    }

    const candidate = data?.candidates?.[0];
    const text = (candidate?.content?.parts || []).filter((part) => !part.thought).map((part) => part.text || "").join("");
    if (!text.trim()) throw new AiError("AI_BAD_ANSWER", `empty answer (${data?.promptFeedback?.blockReason || candidate?.finishReason || "no reason"})`);
    return text;
};
