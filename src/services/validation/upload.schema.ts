import { z } from "zod";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;

export function validateImageFile(file: File): void {
  const schema = z.object({
    type: z.enum(ACCEPTED_IMAGE_TYPES),
    size: z.number().max(MAX_UPLOAD_SIZE_BYTES),
  });

  schema.parse({
    type: file.type,
    size: file.size,
  });
}
