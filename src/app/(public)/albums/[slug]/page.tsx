import { notFound } from "next/navigation";
import { albumService } from "@/services/album.service";
import { PublicAlbumView } from "@/components/public/public-album-view";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function PublicAlbumPage({ params }: Props) {
  const { slug } = await params;
  let data: Awaited<ReturnType<typeof albumService.getPublicAlbumBySlug>>;

  try {
    data = await albumService.getPublicAlbumBySlug(slug);
  } catch {
    notFound();
  }

  return (
    <PublicAlbumView
      albumSlug={slug}
      albumTitle={data.album.title}
      albumCoverImage={data.album.coverImage}
      photos={data.photos}
    />
  );
}
