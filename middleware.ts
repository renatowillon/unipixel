import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { authCookieName } from "@/lib/auth";
import {
  isAdminApiRoute,
  isAdminPageRoute,
  isAuthPageRoute,
} from "@/middleware/role-guard";

const encoder = new TextEncoder();

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is required");
  }

  const { payload } = await jwtVerify(token, encoder.encode(secret));
  return payload;
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/Dashboard") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  const token = request.cookies.get(authCookieName)?.value;

  if (!token) {
    if (isAdminApiRoute(path)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (isAdminPageRoute(path)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  try {
    const payload = await verifyToken(token);
    if (isAuthPageRoute(path)) {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = "/dashboard";
      return NextResponse.redirect(adminUrl);
    }

    if (isAdminApiRoute(path) || isAdminPageRoute(path)) {
      if (payload.role !== "ADMIN") {
        if (isAdminApiRoute(path)) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/login";
        return NextResponse.redirect(loginUrl);
      }
    }

    return NextResponse.next();
  } catch {
    if (isAdminApiRoute(path)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (isAdminPageRoute(path)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/api/admin/:path*", "/admin/:path*", "/dashboard", "/login", "/register", "/Dashboard"],
};
