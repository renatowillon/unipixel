import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default("7d"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_BUCKET: z.string().min(1),
  FACE_ENGINE: z.enum(["local", "compreface"]).default("local"),
  COMPRE_FACE_URL: z.string().url().optional(),
  COMPRE_FACE_API_KEY: z.string().optional(),
  FACE_COLLECTION_DEFAULT: z.string().min(1).default("evento_2026"),
  FACE_SEARCH_LIMIT: z.coerce.number().int().positive().default(5),
  COMPREFACE_URL: z.string().url().optional(),
  COMPREFACE_DETECTION_API_KEY: z.string().optional(),
  COMPREFACE_DET_PROB_THRESHOLD: z.coerce.number().min(0).max(1).default(0.7),
  COMPREFACE_TIMEOUT_MS: z.coerce.number().int().positive().default(12000),
  FACE_SIMILARITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.62),
  FACE_MATCH_THRESHOLD: z.coerce.number().min(0).max(2).default(0.6),
  FACE_CLUSTER_THRESHOLD: z.coerce.number().min(0).max(2).default(0.55),
  FACE_SEARCH_THRESHOLD: z.coerce.number().min(0).max(2).default(0.7),
  FACE_MAX_SCORE_GAP_FROM_BEST: z.coerce.number().min(0).max(1).default(0.04),
  FACE_MIN_DETECTION_CONFIDENCE: z.coerce.number().min(0).max(1).default(0.5),
  FACE_MIN_SIZE_PX: z.coerce.number().int().positive().default(72),
  RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(15),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables: ${parsed.error.message}`);
}

if (parsed.data.SUPABASE_SERVICE_ROLE_KEY.startsWith("sb_publishable_")) {
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY is using a publishable key. Use Supabase service role (secret) key for server uploads.",
  );
}

if (parsed.data.FACE_ENGINE === "compreface") {
  const hasNewConfig = parsed.data.COMPRE_FACE_URL && parsed.data.COMPRE_FACE_API_KEY;
  const hasLegacyConfig = parsed.data.COMPREFACE_URL && parsed.data.COMPREFACE_DETECTION_API_KEY;

  if (!hasNewConfig && !hasLegacyConfig) {
    throw new Error(
      "FACE_ENGINE=compreface requires COMPRE_FACE_URL/COMPRE_FACE_API_KEY or COMPREFACE_URL/COMPREFACE_DETECTION_API_KEY",
    );
  }
}
const resolvedCompreFaceUrl = parsed.data.COMPRE_FACE_URL ?? parsed.data.COMPREFACE_URL;
const resolvedCompreFaceApiKey = parsed.data.COMPRE_FACE_API_KEY ?? parsed.data.COMPREFACE_DETECTION_API_KEY;

export const env = {
  ...parsed.data,
  COMPRE_FACE_URL: resolvedCompreFaceUrl,
  COMPRE_FACE_API_KEY: resolvedCompreFaceApiKey,
} as const;
