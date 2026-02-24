import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/request-auth";
import { authService } from "@/services/auth.service";
import { toHttpError } from "@/lib/http";

export async function GET() {
  try {
    const authUser = await requireAuthenticatedUser();
    const user = await authService.getUserById(authUser.sub);
    return NextResponse.json({ user });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
