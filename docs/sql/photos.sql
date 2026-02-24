CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id TEXT NOT NULL,
  collection TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS photos_subject_id_idx ON photos(subject_id);
CREATE INDEX IF NOT EXISTS photos_collection_idx ON photos(collection);
CREATE INDEX IF NOT EXISTS photos_subject_collection_idx ON photos(subject_id, collection);
