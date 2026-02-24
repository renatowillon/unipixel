import { albumRepository } from "@/repositories/album.repository";
import { photoRepository } from "@/repositories/photo.repository";
import { createSlug } from "@/lib/slug";

export const albumService = {
  listAlbums() {
    return albumRepository.list();
  },

  async createAlbum(input: {
    title: string;
    description?: string;
    createdBy: string;
  }) {
    const base = createSlug(input.title);
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    const slug = `${base}-${uniqueSuffix}`;

    return albumRepository.create({
      title: input.title,
      description: input.description,
      createdBy: input.createdBy,
      slug,
    });
  },

  async deleteAlbum(albumId: string) {
    const existing = await albumRepository.findById(albumId);
    if (!existing) {
      throw new Error("Album not found");
    }

    return albumRepository.deleteById(albumId);
  },

  async getPublicAlbumBySlug(slug: string) {
    const album = await albumRepository.findBySlug(slug);
    if (!album) {
      throw new Error("Album not found");
    }

    const photos = await photoRepository.listByAlbumId(album.id);
    return { album, photos };
  },

  async getAdminAlbumById(albumId: string) {
    const album = await albumRepository.findWithPhotosById(albumId);
    if (!album) {
      throw new Error("Album not found");
    }
    return album;
  },

  async setAlbumCoverFromPhoto(input: { albumId: string; photoId: string }) {
    const album = await albumRepository.findById(input.albumId);
    if (!album) {
      throw new Error("Album not found");
    }

    const photo = await photoRepository.findById(input.photoId);
    if (!photo || photo.albumId !== input.albumId) {
      throw new Error("Photo not found in album");
    }

    return albumRepository.updateCoverImage(input.albumId, photo.url);
  },
};
