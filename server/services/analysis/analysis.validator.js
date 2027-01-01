const isTextList = (list) => Array.isArray(list) && list.every((item) => typeof item === "string");

/** Checks the AI's answer to the analysis question. Throws an Error that says what is wrong. */
export const checkAnalysis = (answer) => {
    const riskLevel = String(answer?.riskLevel).toLowerCase().trim();
    if (typeof answer?.summary !== "string" || !answer.summary.trim()) throw new Error("no summary");
    if (!isTextList(answer.strengths)) throw new Error("strengths is not a list of texts");
    if (!isTextList(answer.weaknesses)) throw new Error("weaknesses is not a list of texts");
    if (!["low", "medium", "high"].includes(riskLevel)) throw new Error("unknown riskLevel");
    return { summary: answer.summary.trim(), strengths: answer.strengths, weaknesses: answer.weaknesses, riskLevel };
};
