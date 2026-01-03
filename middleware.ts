import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get("token")?.value;
  const isLoginPage = path.startsWith("/auth/login");

  console.log("Middleware Check:", path, token);

  // Kalau BELUM login dan akses ADMIN
  if (!token && path.startsWith("/admin")) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // Kalau SUDAH login tapi ke halaman login
  if (token && isLoginPage) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}


export const config = {
  matcher: [
    "/admin/:path*", 
    "/auth/login"
  ],
};