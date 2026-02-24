import { albumRepository } from "@/repositories/album.repository";
import { faceService } from "@/services/face.service";
import type { FaceMatchDTO } from "@/types/domain";

export const faceSearchService = {
  async searchBySelfie(input: { albumSlug: string; selfie: File }): Promise<FaceMatchDTO[]> {
    const album = await albumRepository.findBySlug(input.albumSlug);
    if (!album) {
      throw new Error("Album not found");
    }

    const selfieBuffer = Buffer.from(await input.selfie.arrayBuffer());
    const result = await faceService.searchBySelfie(album.id, selfieBuffer);

    if (!result.found || !result.imageUrls?.length) {
      return [];
    }

    return result.imageUrls.map((imageUrl) => ({
      photoId: imageUrl,
      photoUrl: imageUrl,
      score: result.distance ? 1 - result.distance : 1,
    }));
  },
};

