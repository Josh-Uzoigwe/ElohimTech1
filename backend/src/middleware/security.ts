import { Request, Response, NextFunction } from 'express';

export const securityHeaders = (_req: Request, res: Response, next: NextFunction): void => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
};

interface RateLimitEntry {
    count: number;
    resetAt: number;
}

interface RateLimiterOptions {
    windowMs: number;
    maxRequests: number;
    message?: string;
}

export function createRateLimiter({
    windowMs,
    maxRequests,
    message = 'Too many requests, please try again later.',
}: RateLimiterOptions) {
    const store = new Map<string, RateLimitEntry>();

    // Periodically purge expired keys so memory remains bounded
    const cleanupTimer = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of store.entries()) {
            if (entry.resetAt <= now) {
                store.delete(key);
            }
        }
    }, Math.max(windowMs, 60_000));

    cleanupTimer.unref();

    return (req: Request, res: Response, next: NextFunction): void => {
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        const current = store.get(ip);

        if (!current || current.resetAt <= now) {
            store.set(ip, { count: 1, resetAt: now + windowMs });
            res.setHeader('X-RateLimit-Limit', String(maxRequests));
            res.setHeader('X-RateLimit-Remaining', String(maxRequests - 1));
            next();
            return;
        }

        current.count += 1;
        const remaining = Math.max(0, maxRequests - current.count);
        res.setHeader('X-RateLimit-Limit', String(maxRequests));
        res.setHeader('X-RateLimit-Remaining', String(remaining));

        if (current.count > maxRequests) {
            const retryAfterSeconds = Math.ceil((current.resetAt - now) / 1000);
            res.setHeader('Retry-After', String(retryAfterSeconds));
            res.status(429).json({ message });
            return;
        }

        next();
    };
}
