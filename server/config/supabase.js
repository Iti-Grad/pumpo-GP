import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const isValidUrl = (url) => { try { return /^https?:\/\//i.test(url) && Boolean(new URL(url)); } catch { return false; } };
const hasValidCredentials = isValidUrl(supabaseUrl) && supabaseKey && !supabaseKey.startsWith("your_");

if (!hasValidCredentials) {
    console.warn("⚠️  Supabase credentials are missing or invalid. File uploads will be disabled.");
}

// Use placeholder values when credentials are absent so the module loads without crashing.
// Any actual upload attempt will fail with a clear runtime error.
export const supabase = createClient(
    hasValidCredentials ? supabaseUrl : "https://placeholder.supabase.co",
    hasValidCredentials ? supabaseKey : "placeholder-key",
    {
        auth: {
            persistSession: false
        },
        global: {
            fetch: (url, options) => {
                return fetch(url, { ...options, signal: AbortSignal.timeout(60000) });
            }
        }
    }
);
