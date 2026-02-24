import { z } from "zod";

export const createAlbumSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(280).optional(),
});

export const setAlbumCoverSchema = z.object({
  photoId: z.string().trim().min(1),
});
