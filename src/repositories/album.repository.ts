import type { Album } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const albumRepository = {
  list(): Promise<Album[]> {
    return prisma.album.findMany({
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string): Promise<Album | null> {
    return prisma.album.findUnique({ where: { id } });
  },

  findWithPhotosById(id: string) {
    return prisma.album.findUnique({
      where: { id },
      include: {
        photos: {
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  findBySlug(slug: string): Promise<Album | null> {
    return prisma.album.findUnique({ where: { slug } });
  },

  create(input: {
    title: string;
    description?: string;
    slug: string;
    createdBy: string;
  }): Promise<Album> {
    return prisma.album.create({ data: input });
  },

  deleteById(id: string): Promise<Album> {
    return prisma.album.delete({ where: { id } });
  },

  updateCoverImage(id: string, coverImage: string | null): Promise<Album> {
    return (prisma as unknown as { album: { update: (input: unknown) => Promise<Album> } }).album.update({
      where: { id },
      data: { coverImage },
    });
  },
};
