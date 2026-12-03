
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env";
import { AppError } from "./utils/AppError";
import { errorMiddleware } from "./middlewares/error.middleware";

// Routes
import authRoutes from "./modules/auth/routes/auth.routes";
import userRoutes from "./modules/users/routes/user.routes";

// Fitness Routes
import goalRoutes from "./modules/fitness/routes/goal.routes";
import measurementRoutes from "./modules/fitness/routes/measurement.routes";
import analyticsRoutes from "./modules/fitness/routes/analytics.routes";
import dashboardRoutes from "./modules/fitness/routes/dashboard.routes";
import recommendationRoutes from "./modules/fitness/routes/recommendation.routes";
import recoveryRoutes from "./modules/fitness/routes/recovery.routes";

// Workout Routes
import workoutRoutes from "./modules/workouts/routes/workout.routes";
import workoutSessionRoutes from "./modules/workoutSessions/routes/workoutSession.routes";

// Nutrition Routes
import nutritionRoutes from "./modules/nutrition/routes/nutrition.routes";
import nutritionPlanRoutes from "./modules/nutrition/routes/nutritionPlan.routes";
import nutritionTrackingRoutes from "./modules/nutrition/routes/nutritionTracking.routes";
import foodRecognitionRoutes from "./modules/nutrition/routes/foodRecognition.routes";
import foodRecognitionHistoryRoutes from "./modules/nutrition/routes/foodRecognitionHistory.routes";

import { generalApiRateLimiter } from "./middlewares/rateLimit.middleware";

// AI Coach Routes
import aiCoachRoutes from "./modules/ai-coach/routes/aiCoach.routes";

const app = express();

// Security
app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(helmet());

// CORS
const allowedOrigins = env.CORS_ORIGIN
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Mobile clients and non-browser clients
      // may not send an Origin header.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new AppError("Origin not allowed by CORS", 403));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

// Request parsers
app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb",
  })
);

app.use(cookieParser());

// Health check
app.get("/api/v1/health", (req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "FitGenius AI API is running",
    data: {
      status: "healthy",
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);

// Fitness APIs
app.use("/api/v1/fitness/goals", goalRoutes);
app.use("/api/v1/fitness/measurements", measurementRoutes);
app.use("/api/v1/fitness/analytics", analyticsRoutes);
app.use("/api/v1/fitness/dashboard", dashboardRoutes);
app.use("/api/v1/fitness/recommendations", recommendationRoutes);
app.use("/api/v1/fitness/recovery", recoveryRoutes);

// Workout APIs
app.use("/api/v1/workouts", workoutRoutes);
app.use("/api/v1/workout-sessions", workoutSessionRoutes);

// Nutrition APIs
app.use("/api/v1/nutrition", nutritionRoutes);
app.use("/api/v1/nutrition/plans", nutritionPlanRoutes);
app.use("/api/v1/nutrition/tracking", nutritionTrackingRoutes);
app.use("/api/v1/nutrition", foodRecognitionRoutes);
app.use(
  "/api/v1/nutrition/food-recognition-history",
  foodRecognitionHistoryRoutes
);

// AI Coach API
app.use("/api/v1/ai-coach", aiCoachRoutes);
// General API rate limiting
app.use("/api/v1", generalApiRateLimiter);

// 404 handler
app.use((req: Request, res: Response, next: NextFunction) => {
  next(
    new AppError(
      `Route ${req.method} ${req.originalUrl} not found`,
      404
    )
  );
});

// Global error handler - must be last
app.use(errorMiddleware);

export default app;
