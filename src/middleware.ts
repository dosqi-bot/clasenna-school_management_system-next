import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get("token")?.value;

  // 👇 1. SAFETY NET: Jangan jalankan middleware untuk file static/internal
  // Ini memastikan CSS, Gambar, JS, dan file _next tidak kena redirect aneh-aneh.
  if (
    path.startsWith("/_next") || 
    path.startsWith("/api") || // Opsional: jika API punya auth sendiri
    path.includes(".") // Menghindari file berekstensi (contoh: gambar.png, style.css)
  ) {
    return NextResponse.next();
  }

  const isLoginPage = path.startsWith("/auth/login");
  const isAdminPage = path.startsWith("/admin");
  const isRootPage = path === "/"; 


  // 2. Logic Root Page (/)
  if (isRootPage) {
    if (!token) return NextResponse.redirect(new URL("/auth/login", request.url));
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  
  if (isAdminPage && !token) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // 4. Logic Login (Redirect user bandel yang sudah login tapi mau ke page login)
  if (isLoginPage && token) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Update Matcher agar lebih aman (Mengecualikan _next dan file static)
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};