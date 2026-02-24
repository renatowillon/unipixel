import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/request-auth";
import { albumService } from "@/services/album.service";
import { createAlbumSchema } from "@/services/validation/album.schema";
import { toHttpError } from "@/lib/http";

export async function GET() {
  try {
    await requireAdminUser();
    const albums = await albumService.listAlbums();
    return NextResponse.json({ albums });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAdminUser();
    const body = createAlbumSchema.parse(await request.json());
    const album = await albumService.createAlbum({
      title: body.title,
      description: body.description,
      createdBy: user.sub,
    });

    return NextResponse.json({ album }, { status: 201 });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
