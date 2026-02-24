import { NextResponse } from "next/server";
import { faceSearchService } from "@/services/face-search.service";
import { assertRateLimit } from "@/lib/rate-limit";
import { toHttpError } from "@/lib/http";

type Params = {
  params: Promise<{ slug: string }>;
};

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request, { params }: Params) {
  try {
    const ip = extractClientIp(request);
    assertRateLimit(ip);

    const { slug } = await params;
    const formData = await request.formData();
    const selfie = formData.get("selfie");

    if (!(selfie instanceof File)) {
      throw new Error("selfie file is required");
    }

    const matches = await faceSearchService.searchBySelfie({
      albumSlug: slug,
      selfie,
    });

    return NextResponse.json({ matches });
  } catch (error) {
    const httpError = toHttpError(error);
    return NextResponse.json({ error: httpError.message }, { status: httpError.status });
  }
}
