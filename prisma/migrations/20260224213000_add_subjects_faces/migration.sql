CREATE TABLE "Subject" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Face" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "subjectId" TEXT NOT NULL,
  "imageId" TEXT NOT NULL,
  "descriptor" JSONB NOT NULL,
  "boundingBox" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Face_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Subject_eventId_idx" ON "Subject"("eventId");
CREATE INDEX "Face_eventId_idx" ON "Face"("eventId");
CREATE INDEX "Face_subjectId_idx" ON "Face"("subjectId");
CREATE INDEX "Face_imageId_idx" ON "Face"("imageId");

ALTER TABLE "Subject"
ADD CONSTRAINT "Subject_eventId_fkey"
FOREIGN KEY ("eventId") REFERENCES "Album"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Face"
ADD CONSTRAINT "Face_eventId_fkey"
FOREIGN KEY ("eventId") REFERENCES "Album"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Face"
ADD CONSTRAINT "Face_subjectId_fkey"
FOREIGN KEY ("subjectId") REFERENCES "Subject"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Face"
ADD CONSTRAINT "Face_imageId_fkey"
FOREIGN KEY ("imageId") REFERENCES "Photo"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
