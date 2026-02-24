import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/request-auth";
import { toHttpError } from "@/lib/http";
import { authService } from "@/services/auth.service";
import { updateProfileSchema } from "@/services/validation/profile.schema";

export async function GET() {
  try {
    const authUser = await requireAdminUser();
    const user = await authService.getUserById(authUser.sub);
    return NextResponse.json({ user });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}

export async function PATCH(request: Request) {
  try {
    const authUser = await requireAdminUser();
    const body = updateProfileSchema.parse(await request.json());
    const user = await authService.updateProfile({
      userId: authUser.sub,
      name: body.name,
      email: body.email,
    });
    return NextResponse.json({ user });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
