import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase";
import { photoRepository } from "@/repositories/photo.repository";

export const photoService = {
  async deletePhoto(photoId: string) {
    const photo = await photoRepository.findById(photoId);
    if (!photo) {
      throw new Error("Photo not found");
    }

    const { error } = await supabaseAdmin.storage.from(env.SUPABASE_BUCKET).remove([photo.storageKey]);
    if (error) {
      throw new Error(`Storage delete failed: ${error.message}`);
    }

    await photoRepository.deleteById(photoId);
  },
};
