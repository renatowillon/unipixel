import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import type { JwtPayload } from "@/types/auth";

const encoder = new TextEncoder();
const COOKIE_NAME = "unipixel_token";

function expirationToSeconds(expiration: string): number {
  if (expiration.endsWith("d")) {
    return Number(expiration.slice(0, -1)) * 24 * 60 * 60;
  }

  if (expiration.endsWith("h")) {
    return Number(expiration.slice(0, -1)) * 60 * 60;
  }

  if (expiration.endsWith("m")) {
    return Number(expiration.slice(0, -1)) * 60;
  }

  return Number(expiration);
}

export async function signAccessToken(payload: JwtPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN)
    .sign(encoder.encode(env.JWT_SECRET));
}

export async function verifyAccessToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, encoder.encode(env.JWT_SECRET));

  return {
    sub: String(payload.sub),
    email: String(payload.email),
    role: payload.role as JwtPayload["role"],
  };
}

export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: expirationToSeconds(env.JWT_EXPIRES_IN),
  });
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

export const authCookieName = COOKIE_NAME;
