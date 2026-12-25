/**
 * middleware/rate-limit.js
 * Lightweight, dependency-free in-memory rate limiter for public & auth routes.
 */

function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 30, message = 'Too many requests. Please wait a moment and try again.' } = {}) {
  const hits = new Map();

  // Periodic cleanup to avoid unbounded memory growth
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }, Math.min(windowMs, 10 * 60 * 1000));
  if (timer.unref) timer.unref();

  return function rateLimit(req, res, next) {
    const ip = (req.ip || req.headers['x-forwarded-for'] || 'local').toString().split(',')[0].trim();
    const key = `${ip}:${req.baseUrl || ''}:${req.path || ''}`;
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      if (req.headers.accept && req.headers.accept.includes('application/json')) {
        return res.status(429).json({ error: message });
      }
      return res.status(429).send(message);
    }
    return next();
  };
}

module.exports = { createRateLimiter };
