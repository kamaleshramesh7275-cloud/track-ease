import rateLimit from "express-rate-limit";

/**
 * Dedicated rate limiter for Gemini AI forecasting endpoints.
 */
export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many AI forecast requests. Please try again later." },
});
