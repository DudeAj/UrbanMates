import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicPagePaths = [
  "/",
  "/login",
  "/register",
  "/verify-otp",
  "/property",
  "/privacy-policy",
  "/terms-and-conditions",
  "/swagger",
];

const publicApiPaths = [
  "/api/auth/otp/generate",
  "/api/auth/otp/verify",
  "/api/auth/login",
  "/api/auth/register",
  "/api/property",
  "/api/property/*",
  "/api/swagger",
];

const publicApiPatterns = [
  /^\/api\/property\/.*/, // matches /api/property/* (anything after /property/)
  /^\/property\/.*/,
];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (publicPagePaths.includes(pathname)) {
    return NextResponse.next();
  }

  // ✅ Public API (exact match)
  if (publicApiPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // ✅ Public API (pattern match e.g. /api/property/*)
  if (publicApiPatterns.some((pattern) => pattern.test(pathname))) {
    return NextResponse.next();
  }

  // 🔒 Everything else → requires token
  let token;
  if (request.headers.get("authorization")?.split(" ")[1]) {
    // mobile
    token = request.headers.get("authorization")?.split(" ")[1];
  } else {
    // web
    token = request.cookies.get("token")?.value;
  }
  // API requests
  if (pathname.startsWith("/api")) {
    if (!token) {
      return new NextResponse(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    return NextResponse.next();
  }

  // Page requests
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images|cities|avatar|assets|uploads|preferences|fonts).*)",
  ],
};
