import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/request-auth";
import { toHttpError } from "@/lib/http";
import { faceIndexService } from "@/services/face-index.service";

type Params = {
  params: Promise<{ albumId: string }>;
};

export async function POST(_: Request, { params }: Params) {
  try {
    await requireAdminUser();
    const { albumId } = await params;
    const result = await faceIndexService.reindexAlbum(albumId);
    return NextResponse.json(result);
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
