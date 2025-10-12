import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });
  const isAuthenticated = !!token;
  
  const isAuthPage = request.nextUrl.pathname.startsWith("/auth");
  const isPublicPage = request.nextUrl.pathname === "/" || 
                      request.nextUrl.pathname === "/privacy" || 
                      request.nextUrl.pathname === "/terms";
  const isApiRoute = request.nextUrl.pathname.startsWith("/api");

  // Allow API routes and public pages
  if (isApiRoute || isPublicPage) {
    return NextResponse.next();
  }

  // Redirect authenticated users away from auth pages
  if (isAuthPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // Redirect unauthenticated users to sign in
  if (!isAuthPage && !isAuthenticated) {
    const signInUrl = new URL("/auth/signin", request.url);
    signInUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|static|favicon.ico|icons|manifest.webmanifest|robots.txt|sw.js).*)"],
};
