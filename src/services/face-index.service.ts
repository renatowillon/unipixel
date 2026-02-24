import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase";
import { albumRepository } from "@/repositories/album.repository";
import { photoRepository } from "@/repositories/photo.repository";
import { faceService } from "@/services/face.service";
import { prisma } from "@/lib/prisma";

export const faceIndexService = {
  async reindexAlbum(albumId: string): Promise<{ indexed: number; skipped: number }> {
    const album = await albumRepository.findById(albumId);
    if (!album) {
      throw new Error("Album not found");
    }

    await faceService.loadModels();
    await prisma.face.deleteMany({ where: { eventId: albumId } });
    await prisma.subject.deleteMany({ where: { eventId: albumId } });

    const photos = await photoRepository.listByAlbumId(albumId);
    let indexed = 0;
    let skipped = 0;

    for (const photo of photos) {
      console.info(`[face-index] processing photo ${photo.id}`);
      const { data, error } = await supabaseAdmin.storage
        .from(env.SUPABASE_BUCKET)
        .download(photo.storageKey);

      if (error || !data) {
        skipped += 1;
        continue;
      }

      const buffer = Buffer.from(await data.arrayBuffer());
      try {
        await faceService.registerDetectedFaces({
          eventId: albumId,
          imageId: photo.id,
          imageBuffer: buffer,
        });
        indexed += 1;
        console.info(`[face-index] indexed photo ${photo.id}`);
      } catch {
        skipped += 1;
        console.warn(`[face-index] skipped photo ${photo.id}`);
      }
    }

    return { indexed, skipped };
  },
};

