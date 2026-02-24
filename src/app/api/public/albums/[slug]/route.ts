import { NextResponse } from "next/server";
import { albumService } from "@/services/album.service";
import { toHttpError } from "@/lib/http";

type Params = {
  params: Promise<{ slug: string }>;
};

export async function GET(_: Request, { params }: Params) {
  try {
    const { slug } = await params;
    const data = await albumService.getPublicAlbumBySlug(slug);
    return NextResponse.json(data);
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
