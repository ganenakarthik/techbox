import { Redis } from "@upstash/redis";

let redisClient: Redis | null = null;

/**
 * Returns a singleton Upstash Redis client if REST credentials are configured,
 * or null when running without Redis (safe local/fallback mode).
 */
export function getRedis(): Redis | null {
  if (redisClient) return redisClient;

  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

  if (!url || !token) return null;

  redisClient = new Redis({ url, token });
  return redisClient;
}
