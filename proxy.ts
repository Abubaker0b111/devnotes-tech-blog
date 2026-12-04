import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

// The proxy is the FIRST check only. It reads the signed session cookie and
// redirects early. Every page, Server Action and Route Handler checks again on the server.
const { auth } = NextAuth(authConfig);

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  const user = request.auth?.user;

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isProtected = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
  const isAdminArea = pathname.startsWith("/admin");

  // Logged-in users do not need the login or register page.
  if (isAuthPage && user) {
    const home = user.role === "ADMIN" ? "/admin" : "/dashboard";
    return NextResponse.redirect(new URL(home, request.nextUrl));
  }

  // Logged-out users go to /login and come back to the page they wanted afterwards.
  if (isProtected && !user) {
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // Logged in, but not an admin: show the 403 page.
  if (isAdminArea && user && user.role !== "ADMIN") {
    return NextResponse.rewrite(new URL("/forbidden", request.nextUrl), { status: 403 });
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/register"],
};
