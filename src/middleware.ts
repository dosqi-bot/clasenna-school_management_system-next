import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // Ambil token dari Cookies
  // Pastikan saat login Anda menyimpan cookie bernama 'token'
  const token = request.cookies.get("token")?.value;

  const isLoginPage = path.startsWith("/auth/login");
  const isAdminPage = path.startsWith("/admin");

  // 1. Kalau mau masuk Admin tapi gak punya token -> Tendang ke Login
  if (isAdminPage && !token) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // 2. Kalau sudah Login (punya token) tapi buka halaman Login -> Tendang ke Dashboard
  if (isLoginPage && token) {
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