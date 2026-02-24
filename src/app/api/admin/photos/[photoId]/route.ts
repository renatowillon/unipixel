import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/request-auth";
import { toHttpError } from "@/lib/http";
import { photoService } from "@/services/photo.service";

type Params = {
  params: Promise<{ photoId: string }>;
};

export async function DELETE(_: Request, { params }: Params) {
  try {
    await requireAdminUser();
    const { photoId } = await params;
    await photoService.deletePhoto(photoId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
