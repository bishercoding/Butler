import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseSettings } from "./office-session";

const { url, key } = supabaseSettings();

/** Reads what every visitor may see. It has no user, so it cannot reach private data. */
export const publicDatabase = createClient<Database>(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** The public address of a butler's photo. */
export function photoUrl(path: string): string {
  return publicDatabase.storage.from("butler-photos").getPublicUrl(path).data.publicUrl;
}
