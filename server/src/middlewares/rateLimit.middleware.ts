
import rateLimit from "express-rate-limit";

// Shared response for rate-limited requests
const rateLimitResponse = {
  success: false,
  message: "Too many requests. Please try again later.",
};

// Authentication: login, registration, refresh, logout
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse,
});

// AI Coach: protect expensive AI requests
export const aiCoachRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse,
});

// Food Recognition: protect image analysis requests
export const foodRecognitionRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse,
});

// General API protection
export const generalApiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse,
});