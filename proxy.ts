import { NextResponse, type NextRequest } from "next/server";

// Sends addresses without a language to /ar or /en, using the browser's first
// supported language. English is used when neither is listed.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (/^\/(en|ar)(\/|$)/.test(pathname)) return;

  const preferred = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((entry) => entry.trim().slice(0, 2).toLowerCase())
    .find((code) => code === "ar" || code === "en");

  const url = request.nextUrl.clone();
  url.pathname = `/${preferred ?? "en"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next.js files and anything with a file extension.
  matcher: ["/((?!_next|.*\\..*).*)"],
};
