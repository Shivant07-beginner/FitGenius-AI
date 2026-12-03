
import { Router } from "express";

import {
  startWorkoutHandler,
  getActiveWorkoutHandler,
  getWorkoutHistoryHandler,
  getWorkoutSessionByIdHandler,
  completeWorkoutHandler,
  createSetLogHandler,
  updateSetLogHandler,
  deleteSetLogHandler,
} from "../controllers/workoutSession.controller";

import { authenticate } from "../../auth/middleware/auth.middleware";

const router = Router();

router.use(authenticate);

// Start a workout
router.post("/", startWorkoutHandler);

// Active workout
router.get("/active", getActiveWorkoutHandler);

// Workout history
router.get("/", getWorkoutHistoryHandler);

// Individual workout session
router.get("/:sessionId", getWorkoutSessionByIdHandler);

// Complete workout
router.patch("/:sessionId/complete", completeWorkoutHandler);

// Set tracking
router.post(
  "/:sessionId/exercises/:sessionExerciseId/sets",
  createSetLogHandler
);

router.patch(
  "/:sessionId/exercises/:sessionExerciseId/sets/:setLogId",
  updateSetLogHandler
);

router.delete(
  "/:sessionId/exercises/:sessionExerciseId/sets/:setLogId",
  deleteSetLogHandler
);

export default router;
