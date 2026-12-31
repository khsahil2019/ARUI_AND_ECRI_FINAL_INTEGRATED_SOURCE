import type { Request, Response, NextFunction } from 'express';

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  windowMs: number;
  max: number;
  name: string;
  keyFn?: (req: Request) => string;
  message?: string;
}

const stores = new Map<string, Map<string, Bucket>>();

function getStore(name: string): Map<string, Bucket> {
  let s = stores.get(name);
  if (!s) {
    s = new Map<string, Bucket>();
    stores.set(name, s);
  }
  return s;
}

export function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

/**
 * Lightweight dependency-free sliding/fixed window rate limiter middleware.
 * Protects authentication, invitation, password reset, and API routes.
 */
export function createRateLimiter(opts: RateLimitOptions) {
  const store = getStore(opts.name);

  // Periodically prune expired buckets so memory remains bounded
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of store.entries()) {
      if (v.resetAt <= now) store.delete(k);
    }
  }, Math.max(30_000, Math.min(opts.windowMs, 300_000)));
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = opts.keyFn ? opts.keyFn(req) : `${getClientIp(req)}::${req.baseUrl}${req.path}`;
    let bucket = store.get(key);

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + opts.windowMs };
      store.set(key, bucket);
    }

    bucket.count += 1;
    const remaining = Math.max(0, opts.max - bucket.count);
    const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

    res.setHeader('X-RateLimit-Limit', String(opts.max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));

    if (bucket.count > opts.max) {
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message:
          opts.message ||
          `Too many requests. Please wait ${retryAfterSec} seconds and try again.`,
        retryAfterSeconds: retryAfterSec,
      });
    }

    return next();
  };
}

export function resetRateLimitStore(name?: string) {
  if (name) {
    stores.get(name)?.clear();
  } else {
    for (const s of stores.values()) s.clear();
  }
}

const authLimitMax = Number(process.env.AUTH_RATE_LIMIT_MAX || 40);
const authWindowMs = Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const apiLimitMax = Number(process.env.API_RATE_LIMIT_MAX || 1200);
const apiWindowMs = Number(process.env.API_RATE_LIMIT_WINDOW_MS || 60 * 1000);

export const authRateLimiter = createRateLimiter({
  name: 'auth',
  windowMs: authWindowMs,
  max: authLimitMax,
  keyFn: (req) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `${getClientIp(req)}::${req.path}::${email || 'anon'}`;
  },
  message: 'Too many authentication attempts. Please try again shortly.',
});

export const apiRateLimiter = createRateLimiter({
  name: 'api',
  windowMs: apiWindowMs,
  max: apiLimitMax,
  keyFn: (req) => `${getClientIp(req)}::api`,
  message: 'API rate limit exceeded. Please slow down requests.',
});
