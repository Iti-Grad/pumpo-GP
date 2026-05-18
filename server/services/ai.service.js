import axios from "axios";
import { KnowledgeBase } from "../models/RAG.model.js";
import { ApiError } from "../utils/ApiError.js";

class AIService {
    /**
     * @description Answer client queries using the coach's knowledge base (RAG-lite) + Chat History
     */
    static async askCoachAssistant(coachId, query, history = []) {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new ApiError(500, "AI Service not configured (Missing API Key)");
        }

        // 1. Context Retrieval (RAG Step)
        const knowledgeItems = await KnowledgeBase.find({ coachId }).limit(5).lean();
        
        let context = "";
        if (knowledgeItems.length > 0) {
            context = "COACH KNOWLEDGE CONTEXT:\n";
            knowledgeItems.forEach(item => {
                context += `- Title: ${item.title}, Category: ${item.category}\n`;
            });
        }

        // 2. Prepare Payload with History
        // Gemini expects 'user' and 'model' roles
        const contents = history.map(msg => ({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }]
        }));

        // System Instruction / Identity
        const systemInstruction = `
            You are "Pumpo Assistant", a helpful fitness coaching AI.
            Always prioritize the COACH KNOWLEDGE CONTEXT below if available.
            If the context is empty, use general fitness knowledge but mention it.
            
            ${context || "No specific files uploaded yet."}
            
            Be professional, encouraging, and format your response with Markdown.
        `;

        // Add the current query with the identity instruction
        contents.push({
            role: "user",
            parts: [{ text: `${systemInstruction}\n\nClient Question: ${query}` }]
        });

        try {
            const response = await axios.post(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
                { contents },
                {
                    headers: { 'Content-Type': 'application/json' },
                    timeout: 45000
                }
            );

            const answer = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!answer) throw new Error("Empty response from AI");
            
            return answer;
        } catch (error) {
            console.error("AI Assistant Error:", error.response?.data || error.message);
            throw new ApiError(500, "Failed to get response from AI Assistant");
        }
    }
}

export { AIService };
