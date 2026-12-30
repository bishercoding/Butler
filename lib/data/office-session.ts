import type { CookieOptionsWithName } from "@supabase/ssr";

// Used by the proxy and the server. The office has its own cookie, so office
// staff and customers can be signed in separately in one browser.
export const officeCookie: CookieOptionsWithName = {
  name: "butler-office",
  path: "/",
  sameSite: "lax",
  // Scripts in the page cannot read the login.
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};

export function supabaseSettings(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase settings are missing. See .env.example.");
  return { url, key };
}
