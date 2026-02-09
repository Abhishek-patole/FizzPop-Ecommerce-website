/**
 * Rate Limiting Middleware
 * Simple in-memory rate limiter
 */

const rateLimit = new Map();

// Clean up old entries every hour
setInterval(() => {
    const now = Date.now();
    for (const [key, value] of rateLimit.entries()) {
        if (now - value.resetTime > 3600000) { // 1 hour
            rateLimit.delete(key);
        }
    }
}, 3600000);

/**
 * Create a rate limiter middleware
 * @param {number} maxRequests - Maximum requests per window
 * @param {number} windowMs - Time window in milliseconds
 * @param {boolean} skipAuth - Skip rate limiting for authenticated admin users
 */
const createRateLimiter = (maxRequests = 100, windowMs = 15 * 60 * 1000, skipAuth = false) => {
    return (req, res, next) => {
        // Skip rate limiting for authenticated admin users if enabled
        if (skipAuth && req.user && req.user.role === 'admin') {
            return next();
        }

        // Skip rate limiting in development mode
        if (process.env.NODE_ENV === 'development' && process.env.DISABLE_RATE_LIMIT === 'true') {
            return next();
        }

        const identifier = req.ip || req.connection.remoteAddress;
        const now = Date.now();
        
        if (!rateLimit.has(identifier)) {
            rateLimit.set(identifier, {
                count: 1,
                resetTime: now + windowMs
            });
            return next();
        }

        const userData = rateLimit.get(identifier);

        // Reset if window has passed
        if (now > userData.resetTime) {
            rateLimit.set(identifier, {
                count: 1,
                resetTime: now + windowMs
            });
            return next();
        }

        // Increment count
        userData.count++;

        if (userData.count > maxRequests) {
            const resetIn = Math.ceil((userData.resetTime - now) / 1000);
            return res.status(429).json({
                error: 'Too many requests',
                message: `Rate limit exceeded. Please try again in ${resetIn} seconds.`,
                retryAfter: resetIn
            });
        }

        next();
    };
};

// Export different rate limiters for different routes
module.exports = {
    authLimiter: createRateLimiter(10, 15 * 60 * 1000), // 10 requests per 15 minutes for auth
    apiLimiter: createRateLimiter(500, 15 * 60 * 1000, true), // 500 requests per 15 minutes for API (skip for admins)
    strictLimiter: createRateLimiter(10, 60 * 1000), // 10 requests per minute for sensitive operations
    createRateLimiter, // Export factory function for custom limiters
};
