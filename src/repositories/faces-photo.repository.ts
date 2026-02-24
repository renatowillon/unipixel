import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type FacePhotoRow = {
  id: string;
  subject_id: string;
  collection: string;
  image_url: string;
  created_at: Date;
};

export const facesPhotoRepository = {
  async insertMany(input: {
    subjectId: string;
    collection: string;
    imageUrls: string[];
  }): Promise<void> {
    if (!input.imageUrls.length) {
      return;
    }

    await Promise.all(
      input.imageUrls.map((imageUrl) =>
        prisma.$executeRaw(
          Prisma.sql`INSERT INTO photos (subject_id, collection, image_url) VALUES (${input.subjectId}, ${input.collection}, ${imageUrl})`,
        ),
      ),
    );
  },

  async findBySubject(input: {
    subjectId: string;
    collection?: string;
  }): Promise<FacePhotoRow[]> {
    if (input.collection) {
      return prisma.$queryRaw<FacePhotoRow[]>(
        Prisma.sql`SELECT id, subject_id, collection, image_url, created_at
                   FROM photos
                   WHERE subject_id = ${input.subjectId}
                     AND collection = ${input.collection}
                   ORDER BY created_at DESC`,
      );
    }

    return prisma.$queryRaw<FacePhotoRow[]>(
      Prisma.sql`SELECT id, subject_id, collection, image_url, created_at
                 FROM photos
                 WHERE subject_id = ${input.subjectId}
                 ORDER BY created_at DESC`,
    );
  },
};

