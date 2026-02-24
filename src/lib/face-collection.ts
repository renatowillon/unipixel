import { env } from "@/lib/env";

export function buildFaceCollection(albumId: string): string {
  return `${env.FACE_COLLECTION_DEFAULT}_${albumId}`;
}

