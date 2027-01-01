import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.warn("Supabase credentials are missing. File uploads will fail.");
}

export const supabase = createClient(supabaseUrl || "http://storage.invalid", supabaseKey || "missing", {
    auth: {
        persistSession: false
    },
    global: {
        fetch: (url, options) => {
            return fetch(url, { ...options, signal: AbortSignal.timeout(60000) });
        }
    }
});
