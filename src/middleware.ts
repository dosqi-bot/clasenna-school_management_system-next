import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get("token")?.value;

 
  if (
    path.startsWith("/_next") || 
    path.startsWith("/api") || 
    path.includes(".") 
  ) {
    return NextResponse.next();
  }

  const isLoginPage = path.startsWith("/auth/login");
  const isAdminPage = path.startsWith("/admin");
  const isRootPage = path === "/"; 


  if (isRootPage) {
    if (!token) return NextResponse.redirect(new URL("/auth/login", request.url));
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  
  if (isAdminPage && !token) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  
  if (isLoginPage && token) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  
  matcher: [
  
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};