import { getAuthToken, verifyAccessToken } from "@/lib/auth";
import type { JwtPayload } from "@/types/auth";

export async function requireAuthenticatedUser(): Promise<JwtPayload> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Unauthorized");
  }

  return verifyAccessToken(token);
}

export async function requireAdminUser(): Promise<JwtPayload> {
  const user = await requireAuthenticatedUser();
  if (user.role !== "ADMIN") {
    throw new Error("Forbidden");
  }

  return user;
}
