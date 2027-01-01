import { storage } from "./storage.js";

// Imported first by every test: fixed, fake settings so a developer's real .env is never used.
Object.assign(process.env, {
    NODE_ENV: "test",
    ACCESS_TOKEN_SECRET: "test-access-secret",
    ACCESS_TOKEN_EXPIRY: "1h",
    REFRESH_TOKEN_SECRET: "test-refresh-secret",
    REFRESH_TOKEN_EXPIRY: "7d",
    CLIENT_URL: "http://localhost:5173",
    CORS_ORIGIN: "http://localhost:5173",
    SUPABASE_URL: storage.url,
    SUPABASE_KEY: "test",
    SUPABASE_PROGRESS_BUCKET: "progress-photos",
    GOOGLE_CLIENT_ID: "test",
    GOOGLE_CLIENT_SECRET: "test",
    GOOGLE_CALLBACK_URL: "http://localhost/callback",
    EMAIL_HOST: "127.0.0.1",
    EMAIL_PORT: "9",
    AI_MODE: "off",
    AI_PROVIDER: "gemini",
    GEMINI_API_KEY: "",
    BREVO_API_KEY: "",
    COACH_EMAIL: "",
});
