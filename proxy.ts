import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { officeCookie, supabaseSettings } from "./lib/data/office-session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const locale = pathname.match(/^\/(en|ar)(?=\/|$)/)?.[1];
  if (!locale) return addLanguage(request);

  const isOffice = new RegExp(`^/${locale}/admin(/|$)`).test(pathname);
  if (isOffice && pathname !== `/${locale}/admin/login`) return checkOfficeLogin(request, locale);
}

// Sends addresses without a language to /ar or /en, using the browser's first
// supported language. English is used when neither is listed.
function addLanguage(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const preferred = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((entry) => entry.trim().slice(0, 2).toLowerCase())
    .find((code) => code === "ar" || code === "en");

  const url = request.nextUrl.clone();
  url.pathname = `/${preferred ?? "en"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

// Renews the office login and sends people without one to the login page. This
// is only the first check: each office page also asks if the person is staff.
async function checkOfficeLogin(request: NextRequest, locale: string) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseSettings();
  const client = createServerClient(url, key, {
    cookieOptions: officeCookie,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        for (const { name, value } of items) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  const { data } = await client.auth.getClaims();
  if (!data?.claims) {
    const login = request.nextUrl.clone();
    login.pathname = `/${locale}/admin/login`;
    login.search = "";
    response = NextResponse.redirect(login);
  }
  // Never let a shared cache keep an office page.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Skip Next.js files and anything with a file extension.
  matcher: ["/((?!_next|.*\\..*).*)"],
};
