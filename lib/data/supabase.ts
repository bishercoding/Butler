import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Supabase settings are missing. See .env.example.");

/** Reads what every visitor may see. It has no user, so it cannot reach private data. */
export const publicDatabase = createClient<Database>(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
