import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/request-auth";
import { uploadService } from "@/services/upload.service";
import { toHttpError } from "@/lib/http";

type Params = {
  params: Promise<{ albumId: string }>;
};

export async function POST(request: Request, { params }: Params) {
  try {
    await requireAdminUser();
    const { albumId } = await params;
    const formData = await request.formData();
    const files = formData.getAll("files").filter((item): item is File => item instanceof File);

    if (!files.length) {
      throw new Error("At least one image is required");
    }

    const result = await uploadService.uploadToAlbum({ albumId, files });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
