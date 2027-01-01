import dotenv from "dotenv";

dotenv.config();

const REQUIRED = ["MONGODB_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET", "CLIENT_URL", "SUPABASE_URL", "SUPABASE_KEY"];

const isWebAddress = (value) => {
    try {
        return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
        return false;
    }
};

const isPublicSupabaseKey = (key) => {
    if (key.startsWith("sb_publishable_")) return true;
    try {
        return JSON.parse(Buffer.from(key.split(".")[1], "base64url")).role === "anon";
    } catch {
        return false;
    }
};

/** Fills in the values that can be worked out, so fewer of them have to be typed in on the hosting site. */
export const fillSettings = (env) => {
    // A space or line break copied along with a value is a common mistake
    for (const key of [...REQUIRED, "CORS_ORIGIN", "APP_URL", "BREVO_API_KEY", "EMAIL_FROM_ADDRESS", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "AI_MODE", "AI_PROVIDER", "GEMINI_API_KEY", "GEMINI_MODEL", "LANGFLOW_API_URL", "LANGFLOW_FLOW_ID"]) {
        if (env[key]) env[key] = env[key].trim();
    }
    // Render tells the service its own address, which is also the website's
    env.CLIENT_URL = (env.CLIENT_URL || env.RENDER_EXTERNAL_URL || "").replace(/\/+$/, "");
    env.APP_URL = (env.APP_URL || env.RENDER_EXTERNAL_URL || "").replace(/\/+$/, "");
    for (const key of ["CLIENT_URL", "APP_URL"]) if (!env[key]) delete env[key];
    env.AI_MODE = (env.AI_MODE || "off").toLowerCase();
    env.AI_PROVIDER = (env.AI_PROVIDER || "gemini").toLowerCase();
    env.ACCESS_TOKEN_EXPIRY ||= "15m";
    env.REFRESH_TOKEN_EXPIRY ||= "7d";
    if (env.APP_URL) env.GOOGLE_CALLBACK_URL ||= `${env.APP_URL}/api/v1/auth/google/callback`;
    return env;
};

/** Messages name the setting but never show its value: they end up in the logs. */
export const checkSettings = (env) => {
    const errors = REQUIRED.filter((key) => !env[key]).map((key) => `${key} is missing.`);
    const warnings = [];

    if (env.MONGODB_URI && !/^mongodb(\+srv)?:\/\//.test(env.MONGODB_URI)) errors.push("MONGODB_URI must start with mongodb:// or mongodb+srv://.");
    for (const key of ["CLIENT_URL", "SUPABASE_URL"]) {
        if (env[key] && !isWebAddress(env[key])) errors.push(`${key} must be a full address that starts with https://.`);
    }

    if (env.RENDER_EXTERNAL_URL && env.CLIENT_URL && env.CLIENT_URL !== env.RENDER_EXTERNAL_URL) {
        warnings.push("CLIENT_URL is not the address of this service, so links in emails open another website. Delete CLIENT_URL unless you use your own domain.");
    }
    if (env.ACCESS_TOKEN_SECRET && env.ACCESS_TOKEN_SECRET === env.REFRESH_TOKEN_SECRET) warnings.push("ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET should be different.");
    if ([env.ACCESS_TOKEN_SECRET, env.REFRESH_TOKEN_SECRET].some((secret) => secret && secret.length < 32)) warnings.push("The token secrets should have at least 32 random characters.");
    if (env.SUPABASE_KEY && isPublicSupabaseKey(env.SUPABASE_KEY)) warnings.push("SUPABASE_KEY is the public key, so photos will not work. Use the service_role (secret) key.");
    if (env.BREVO_API_KEY && !env.EMAIL_FROM_ADDRESS) errors.push("EMAIL_FROM_ADDRESS is missing. It is the sender address confirmed in Brevo.");
    if (!env.BREVO_API_KEY && env.RENDER) warnings.push("BREVO_API_KEY is missing. Free Render services cannot send email any other way, so new clients cannot confirm their address.");
    else if (!env.BREVO_API_KEY && !env.EMAIL_USER) warnings.push("No email service is set up, so new clients cannot confirm their address.");
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) warnings.push("Google sign-in is off, because GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing.");
    if (!["off", "test", "live"].includes(env.AI_MODE)) warnings.push("AI is off, because AI_MODE must be off, test or live.");
    else if (env.AI_MODE !== "off") {
        const missing = { gemini: ["GEMINI_API_KEY"], langflow: ["LANGFLOW_API_URL", "LANGFLOW_FLOW_ID"] }[env.AI_PROVIDER]?.filter((key) => !env[key]);
        if (!missing) warnings.push("AI is off, because AI_PROVIDER must be gemini or langflow.");
        else if (missing.length) warnings.push(`AI is off, because ${missing.join(" and ")} is missing.`);
        else if (env.AI_MODE === "live") warnings.push("AI is on for every active client, so their health data is sent to the AI service. Use a paid plan that does not use the data.");
    }
    return { errors, warnings };
};

fillSettings(process.env);

/** In production the server refuses to start with a missing or unusable setting, and says which one. */
export const requireSettings = () => {
    if (process.env.NODE_ENV !== "production") return;
    const { errors, warnings } = checkSettings(process.env);
    for (const warning of warnings) console.warn(`⚠️  ${warning}`);
    if (!errors.length) return;
    console.error(`❌ The server cannot start. Fix these settings:\n${errors.map((error) => `   - ${error}`).join("\n")}`);
    process.exit(1);
};
