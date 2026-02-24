import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { toHttpError } from "@/lib/http";
import { supabaseAdmin } from "@/lib/supabase";
import { faceService } from "@/services/face.service";
import { validateImageFile } from "@/services/validation/upload.schema";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const startedAt = Date.now();

  try {
    const formData = await request.formData();
    const eventId = String(formData.get("eventId") ?? "").trim();
    const files = formData.getAll("files").filter((item): item is File => item instanceof File);

    if (!eventId) {
      throw new Error("eventId is required");
    }
    if (!files.length) {
      throw new Error("At least one file is required");
    }

    const imageUrls: string[] = [];
    let totalFaces = 0;
    await faceService.loadModels();

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      validateImageFile(file);
      const buffer = Buffer.from(await file.arrayBuffer());
      const storageKey = `faces/${eventId}/${Date.now()}-${i}-${randomUUID()}.jpg`;
      const { error } = await supabaseAdmin.storage.from(env.SUPABASE_BUCKET).upload(storageKey, buffer, {
        contentType: "image/jpeg",
        upsert: false,
      });
      if (error) {
        throw new Error(`Storage upload failed: ${error.message}`);
      }

      const { data } = supabaseAdmin.storage.from(env.SUPABASE_BUCKET).getPublicUrl(storageKey);
      imageUrls.push(data.publicUrl);

      const photo = await prisma.photo.create({
        data: {
          albumId: eventId,
          url: data.publicUrl,
          storageKey,
        },
      });

      const faceResult = await faceService.registerDetectedFaces({
        eventId,
        imageId: photo.id,
        imageBuffer: buffer,
      });
      totalFaces += faceResult.facesDetected;
    }

    console.info(
      `[faces/upload] event=${eventId} files=${files.length} faces=${totalFaces} durationMs=${Date.now() - startedAt}`,
    );

    return NextResponse.json({
      success: true,
      total: imageUrls.length,
      totalFaces,
      imageUrls,
    });
  } catch (error) {
    const httpError = toHttpError(error);
    console.error(`[faces/upload] error durationMs=${Date.now() - startedAt} message=${httpError.message}`);
    return NextResponse.json({ success: false, error: httpError.message }, { status: httpError.status });
  }
}
