const CATEGORIES = ["workout", "nutrition", "recovery", "hydration", "lifestyle", "progress"];
const PRIORITIES = ["high", "medium", "low"];

const text = (value) => (typeof value === "string" ? value.trim() : "");

/** Checks the AI's 3 to 6 recommendations. Throws an Error that says what is wrong. */
export const checkRecommendations = (answer) => {
    if (!Array.isArray(answer?.recommendations)) throw new Error("no list of recommendations");
    const titles = new Set();
    const recommendations = answer.recommendations.map((item, index) => {
        const clean = {
            category: text(item?.category).toLowerCase(),
            title: text(item?.title),
            reason: text(item?.reason),
            action: text(item?.action),
            priority: text(item?.priority).toLowerCase()
        };
        if (!CATEGORIES.includes(clean.category)) throw new Error(`recommendation ${index + 1}: unknown category`);
        if (!PRIORITIES.includes(clean.priority)) throw new Error(`recommendation ${index + 1}: unknown priority`);
        if (!clean.title || !clean.reason || !clean.action) throw new Error(`recommendation ${index + 1}: a text is missing`);
        if (titles.has(clean.title.toLowerCase())) throw new Error("the same recommendation twice");
        titles.add(clean.title.toLowerCase());
        return clean;
    });
    if (recommendations.length < 3 || recommendations.length > 6) throw new Error(`${recommendations.length} recommendations instead of 3 to 6`);
    return recommendations;
};
