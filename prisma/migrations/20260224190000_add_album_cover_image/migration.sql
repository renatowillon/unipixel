-- Add cover image support for albums
ALTER TABLE "Album"
ADD COLUMN "coverImage" TEXT;
