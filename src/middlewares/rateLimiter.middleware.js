const { env } = require("../config/env");

const requestStore = new Map();

const apiLimiter = (req, res, next) => {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const windowStart = now - env.rateLimitWindowMs;
  const timestamps = (requestStore.get(key) || []).filter((timestamp) => timestamp > windowStart);

  if (timestamps.length >= env.rateLimitMax) {
    return res.status(429).json({
      message: "Too many requests. Please try again later.",
    });
  }

  timestamps.push(now);
  requestStore.set(key, timestamps);
  return next();
};

module.exports = { apiLimiter };
