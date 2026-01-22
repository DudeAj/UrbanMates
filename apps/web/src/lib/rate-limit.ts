// src/lib/rate-limit.ts
import { LRUCache } from 'lru-cache';

type Options = {
  uniqueTokenPerInterval?: number;
  interval?: number;
};

export default function rateLimit(options?: Options) {
  const tokenCache = new LRUCache<string, number>({
    max: options?.uniqueTokenPerInterval || 500,
    ttl: options?.interval || 60000,
  });

  return {
    check: (limit: number, token: string) => {
      const tokenCount = tokenCache.get(token) || 0;
      tokenCache.set(token, tokenCount + 1);
      return new Promise<void>((resolve, reject) => {
        if (tokenCount >= limit) {
          reject(new Error('Rate limit exceeded'));
        } else {
          resolve();
        }
      });
    },
  };
}