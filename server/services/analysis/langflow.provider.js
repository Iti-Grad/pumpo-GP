import { AiError } from "./aiError.js";

const runAddress = () => {
    const { LANGFLOW_API_URL: url, LANGFLOW_FLOW_ID: flowId } = process.env;
    if (url.includes(flowId)) return url;
    const base = url.replace(/\/+$/, "");
    return `${base}${base.includes("/api/v1/run") ? "" : "/api/v1/run"}/${flowId}?stream=false`;
};

/** Asks a Langflow flow. The flow decides the model, and it can add documents to the question (RAG). */
export const askLangflow = async (prompt, { signal }) => {
    const apiKey = process.env.LANGFLOW_API_KEY;
    const response = await fetch(runAddress(), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(apiKey && { Authorization: `Bearer ${apiKey}`, "x-api-key": apiKey })
        },
        body: JSON.stringify({ input_value: prompt, output_type: "chat", input_type: "chat" }),
        signal
    });
    if (!response.ok) {
        const reason = (await response.text()).slice(0, 300);
        if (response.status === 429) throw new AiError("AI_LIMIT", reason);
        throw new AiError([401, 403, 404].includes(response.status) ? "AI_SETUP" : "AI_UNAVAILABLE", `HTTP ${response.status}: ${reason}`);
    }

    const data = await response.json().catch(() => null);
    const output = data?.outputs?.[0]?.outputs?.[0];
    const text = output?.outputs?.message?.message?.text || output?.results?.message?.text || data?.message;
    if (typeof text !== "string" || !text.trim()) throw new AiError("AI_BAD_ANSWER", "empty answer");
    return text;
};
