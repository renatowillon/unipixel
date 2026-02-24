import { env } from "@/lib/env";

type RateState = {
  count: number;
  expiresAt: number;
};

const bucket = new Map<string, RateState>();

export function assertRateLimit(key: string): void {
  const now = Date.now();
  const ttl = env.RATE_LIMIT_WINDOW_SECONDS * 1000;
  const current = bucket.get(key);

  if (!current || current.expiresAt < now) {
    bucket.set(key, {
      count: 1,
      expiresAt: now + ttl,
    });
    return;
  }

  if (current.count >= env.RATE_LIMIT_MAX_REQUESTS) {
    throw new Error("Rate limit exceeded");
  }

  current.count += 1;
  bucket.set(key, current);
}
