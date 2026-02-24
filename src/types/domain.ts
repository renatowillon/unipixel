import type { UserRole } from "@/types/auth";

export type UserDTO = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};

export type AlbumDTO = {
  id: string;
  title: string;
  description: string | null;
  coverImage?: string | null;
  slug: string;
  createdBy: string;
  createdAt: Date;
};

export type PhotoDTO = {
  id: string;
  albumId: string;
  subjectId?: string | null;
  faceCollection?: string | null;
  url: string;
  storageKey: string;
  createdAt: Date;
};

export type FaceMatchDTO = {
  photoId: string;
  photoUrl: string;
  score: number;
};
