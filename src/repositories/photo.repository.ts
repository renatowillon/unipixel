import type { Photo } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const photoRepository = {
  create(input: {
    albumId: string;
    subjectId?: string | null;
    faceCollection?: string | null;
    url: string;
    storageKey: string;
  }): Promise<Photo> {
    return prisma.photo.create({ data: input });
  },

  listByAlbumId(albumId: string): Promise<Photo[]> {
    return prisma.photo.findMany({
      where: { albumId },
      orderBy: { createdAt: "desc" },
    });
  },

  findById(photoId: string): Promise<Photo | null> {
    return prisma.photo.findUnique({ where: { id: photoId } });
  },

  listByAlbumAndSubject(input: { albumId: string; subjectId: string }): Promise<Photo[]> {
    return prisma.photo.findMany({
      where: { albumId: input.albumId, subjectId: input.subjectId },
      orderBy: { createdAt: "desc" },
    });
  },

  updateFaceIdentity(
    photoId: string,
    input: { subjectId: string; faceCollection: string },
  ): Promise<Photo> {
    return prisma.photo.update({
      where: { id: photoId },
      data: {
        subjectId: input.subjectId,
        faceCollection: input.faceCollection,
      },
    });
  },

  deleteById(photoId: string): Promise<Photo> {
    return prisma.photo.delete({ where: { id: photoId } });
  },

  listEmbeddingsByAlbumId(albumId: string): Promise<
    Array<{
      photoId: string;
      faceIndex: number;
      embedding: number[];
      photo: { url: string };
    }>
  > {
    return prisma.faceEmbedding.findMany({
      where: { photo: { albumId } },
      select: {
        photoId: true,
        faceIndex: true,
        embedding: true,
        photo: {
          select: { url: true },
        },
      },
    });
  },

  async replaceEmbeddingsForPhoto(input: {
    photoId: string;
    embeddings: Array<{ embedding: number[]; detectionScore?: number }>;
  }): Promise<void> {
    await prisma.faceEmbedding.deleteMany({
      where: { photoId: input.photoId },
    });

    if (!input.embeddings.length) {
      return;
    }

    await prisma.faceEmbedding.createMany({
      data: input.embeddings.map((item, index) => ({
        photoId: input.photoId,
        faceIndex: index,
        embedding: item.embedding,
        detectionScore: item.detectionScore,
      })),
    });
  },
};
