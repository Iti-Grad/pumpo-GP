import { ApiError } from "../../utils/ApiError.js";

class LangflowService {
    /**
     * @description Sends a prompt to the configured Langflow endpoint and parses the JSON response.
     * @param {string} prompt - The compiled prompt to send to Langflow.
     * @returns {Promise<Object>} The parsed JSON response from Langflow.
     */
    static async sendToLangflow(prompt) {
        const langflowUrl = process.env.LANGFLOW_API_URL;
        const flowId = process.env.LANGFLOW_FLOW_ID;
        const apiKey = process.env.LANGFLOW_API_KEY;

        if (!langflowUrl) {
            throw new ApiError(500, "Langflow configuration missing: LANGFLOW_API_URL");
        }
        if (!flowId) {
            throw new ApiError(500, "Langflow configuration missing: LANGFLOW_FLOW_ID");
        }

        // Dynamically build the flow run URL if flowId is not already part of LANGFLOW_API_URL
        let fullUrl = langflowUrl;
        if (!langflowUrl.includes(flowId)) {
            const separator = langflowUrl.endsWith("/") ? "" : "/";
            if (!langflowUrl.includes("/api/v1/run")) {
                fullUrl = `${langflowUrl}${separator}api/v1/run/${flowId}?stream=false`;
            } else {
                fullUrl = `${langflowUrl}${separator}${flowId}?stream=false`;
            }
        }

        try {
            // Setup an AbortController for timeout handling (e.g. 30 seconds)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000);

            const headers = {
                "Content-Type": "application/json"
            };
            if (apiKey) {
                headers["Authorization"] = `Bearer ${apiKey}`;
                headers["x-api-key"] = apiKey;
            }

            const response = await fetch(fullUrl, {
                method: "POST",
                headers,
                body: JSON.stringify({
                    input_value: prompt,
                    output_type: "chat",
                    input_type: "chat"
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Langflow HTTP Error ${response.status}: ${errorText}`);
            }

            const rawData = await response.json();

            // Extract the message text from the standard Langflow response format
            let aiText = "";
            try {
                aiText = rawData?.outputs?.[0]?.outputs?.[0]?.outputs?.message?.message?.text ||
                         rawData?.outputs?.[0]?.outputs?.[0]?.results?.message?.text ||
                         rawData?.message ||
                         "";

                if (typeof aiText !== "string" && rawData?.outputs) {
                    aiText = JSON.stringify(rawData);
                }
            } catch (extractError) {
                throw new Error("Unable to parse expected Langflow message structure.");
            }

            if (!aiText) {
                throw new Error("Empty response received from Langflow.");
            }

            // Clean markdown code blocks from the JSON text
            const cleanText = aiText.replace(/```json/gi, "").replace(/```/g, "").trim();

            let parsedJson;
            try {
                parsedJson = JSON.parse(cleanText);
            } catch (parseError) {
                throw new Error(`Failed to parse Langflow output as JSON. Output: ${cleanText}`);
            }

            return parsedJson;

        } catch (error) {
            if (error.name === "AbortError") {
                throw new ApiError(504, "Langflow request timed out after 30 seconds.");
            }
            console.error("[LangflowService] Error:", error.message);
            throw new ApiError(502, `Langflow Service Error: ${error.message}`);
        }
    }
}

export { LangflowService };
