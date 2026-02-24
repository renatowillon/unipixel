import { NextResponse } from "next/server";
import { registerSchema } from "@/services/validation/auth.schema";
import { authService } from "@/services/auth.service";
import { setAuthCookie } from "@/lib/auth";
import { toHttpError } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const body = registerSchema.parse(await request.json());
    const result = await authService.register(body);
    await setAuthCookie(result.token);

    return NextResponse.json({ user: result.user }, { status: 201 });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
