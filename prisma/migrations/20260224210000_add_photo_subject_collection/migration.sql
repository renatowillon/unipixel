ALTER TABLE "Photo"
ADD COLUMN "subjectId" TEXT,
ADD COLUMN "faceCollection" TEXT;

CREATE INDEX "Photo_subjectId_idx" ON "Photo"("subjectId");
CREATE INDEX "Photo_faceCollection_idx" ON "Photo"("faceCollection");
