import { randomUUID } from "node:crypto";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase";
import { albumRepository } from "@/repositories/album.repository";
import { photoRepository } from "@/repositories/photo.repository";
import { faceService } from "@/services/face.service";
import { validateImageFile } from "@/services/validation/upload.schema";

export const uploadService = {
  async uploadToAlbum(input: { albumId: string; files: File[] }) {
    const album = await albumRepository.findById(input.albumId);
    if (!album) {
      throw new Error("Album not found");
    }

    await faceService.loadModels();

    const created = [];
    const warnings: Array<{ photoId: string; reason: string }> = [];

    for (const file of input.files) {
      const startedAt = Date.now();
      validateImageFile(file);

      const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const uuid = randomUUID();
      const storageKey = `${input.albumId}/${uuid}.${extension}`;
      const bytes = Buffer.from(await file.arrayBuffer());

      const { error: uploadError } = await supabaseAdmin.storage
        .from(env.SUPABASE_BUCKET)
        .upload(storageKey, bytes, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(`Storage upload failed: ${uploadError.message}`);
      }

      const { data: publicData } = supabaseAdmin.storage.from(env.SUPABASE_BUCKET).getPublicUrl(storageKey);
      const photo = await photoRepository.create({
        albumId: input.albumId,
        storageKey,
        url: publicData.publicUrl,
      });

      try {
        const result = await faceService.registerDetectedFaces({
          eventId: input.albumId,
          imageId: photo.id,
          imageBuffer: bytes,
        });
        console.info(
          `[upload-face] event=${input.albumId} image=${photo.id} faces=${result.facesDetected} durationMs=${Date.now() - startedAt}`,
        );
      } catch (error) {
        warnings.push({
          photoId: photo.id,
          reason: error instanceof Error ? error.message : "Face detection failed",
        });
      }

      created.push(photo);
    }

    return { photos: created, warnings };
  },
};
