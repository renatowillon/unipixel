import { NextResponse } from "next/server";
import { toHttpError } from "@/lib/http";
import { faceService } from "@/services/face.service";

async function getSelfieBuffer(request: Request): Promise<{ eventId: string; imageBuffer: Buffer }> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const eventId = String(form.get("eventId") ?? "").trim();
    const selfie = form.get("selfie");
    if (!eventId) {
      throw new Error("eventId is required");
    }
    if (!(selfie instanceof File)) {
      throw new Error("selfie is required");
    }

    return {
      eventId,
      imageBuffer: Buffer.from(await selfie.arrayBuffer()),
    };
  }

  const body = (await request.json()) as { eventId?: string; selfieBase64?: string };
  const eventId = String(body.eventId ?? "").trim();
  if (!eventId) {
    throw new Error("eventId is required");
  }
  if (!body.selfieBase64) {
    throw new Error("selfieBase64 is required");
  }

  const base64 = body.selfieBase64.includes(",") ? body.selfieBase64.split(",")[1] : body.selfieBase64;
  return {
    eventId,
    imageBuffer: Buffer.from(base64, "base64"),
  };
}

export async function POST(request: Request) {
  const startedAt = Date.now();

  try {
    const { eventId, imageBuffer } = await getSelfieBuffer(request);
    const result = await faceService.searchBySelfie(eventId, imageBuffer);

    if (!result.found || !result.subjectId) {
      return NextResponse.json({ found: false, images: [] });
    }
    console.info(
      `[faces/search] event=${eventId} subject=${result.subjectId} total=${result.imageUrls?.length ?? 0} durationMs=${Date.now() - startedAt}`,
    );

    return NextResponse.json({
      found: true,
      subjectId: result.subjectId,
      images: result.imageUrls ?? [],
    });
  } catch (error) {
    const httpError = toHttpError(error);
    console.error(`[faces/search] error durationMs=${Date.now() - startedAt} message=${httpError.message}`);
    return NextResponse.json({ found: false, error: httpError.message }, { status: httpError.status });
  }
}
