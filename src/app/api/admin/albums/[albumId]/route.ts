import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/request-auth";
import { albumService } from "@/services/album.service";
import { setAlbumCoverSchema } from "@/services/validation/album.schema";
import { toHttpError } from "@/lib/http";

type Params = {
  params: Promise<{ albumId: string }>;
};

export async function DELETE(_: Request, { params }: Params) {
  try {
    await requireAdminUser();
    const { albumId } = await params;
    await albumService.deleteAlbum(albumId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdminUser();
    const { albumId } = await params;
    const body = setAlbumCoverSchema.parse(await request.json());
    const album = await albumService.setAlbumCoverFromPhoto({
      albumId,
      photoId: body.photoId,
    });
    return NextResponse.json({ album });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
