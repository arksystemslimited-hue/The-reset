import { NextResponse, type NextRequest } from "next/server";

/**
 * Maintenance mode. While this is true, every page on the site shows
 * /maintenance.html (the address in the browser stays the same) and nothing
 * is passed through to the old site. Set it to false, or revert the commit
 * that turned it on, to bring the site back.
 */
const MAINTENANCE = true;

export function middleware(request: NextRequest) {
  if (!MAINTENANCE) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/maintenance.html";
  const res = NextResponse.rewrite(url);
  res.headers.set("X-Robots-Tag", "noindex");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  // Let the page's own files through: Next.js assets, the logo and favicons.
  matcher: ["/((?!_next/|maintenance\\.html|favicon\\.ico|brand-mark-transparent\\.png|the-reset-).*)"],
};
