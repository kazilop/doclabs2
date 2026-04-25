import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = [
  "/",
  "/sign-in",
  "/forbidden",
  "/manifest.webmanifest",
  "/_next",
  "/favicon.ico",
  "/favicon",
  "/icons",
  "/api/auth",
];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some((p) => {
    if (p === "/") return pathname === "/";
    return pathname === p || pathname.startsWith(`${p}/`);
  });
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isPublic(pathname)) return NextResponse.next();

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  if (!token) {
    const signInUrl = new URL("/sign-in", req.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  const role = token.role as string | undefined;
  const hasCompanyId = Boolean(token.companyId);

  // Super admin only for /admin routes
  if (pathname.startsWith("/admin")) {
    // Если в JWT временно нет role, отдаём проверку на уровень страницы (/admin/layout).
    if (role && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/forbidden", req.url));
    }
    return NextResponse.next();
  }

  // Dashboard and operational routes — must have role
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/laboratories") ||
    pathname.startsWith("/devices") ||
    pathname.startsWith("/engineers") ||
    pathname.startsWith("/reports") ||
    pathname.startsWith("/activity") ||
    pathname.startsWith("/quality") ||
    pathname.startsWith("/schedule")
  ) {
    // У части пользователей могут быть старые/неполные JWT без кастомных claims.
    // Не блокируем их здесь: серверные страницы используют auth() и дообогащают сессию.
    if (!role) return NextResponse.next();

    // SUPER_ADMIN has no companyId — redirect to admin dashboard
    if (role === "SUPER_ADMIN" && pathname.startsWith("/dashboard")) {
      // Allow super admin on /dashboard
      return NextResponse.next();
    }

    // Non-super users must have companyId for operational modules
    if (role !== "SUPER_ADMIN" && !hasCompanyId) {
      return NextResponse.redirect(new URL("/forbidden", req.url));
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons|manifest.webmanifest).*)"],
};
