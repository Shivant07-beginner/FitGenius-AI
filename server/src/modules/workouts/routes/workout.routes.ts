
import { Router } from "express";

import {
  createWorkoutPlanHandler,
  getAllWorkoutPlansHandler,
  getWorkoutPlanByIdHandler,
  updateWorkoutPlanHandler,
  deleteWorkoutPlanHandler,
} from "../controllers/workout.controller";

import {
  authenticate,
} from "../../auth/middleware/auth.middleware";
import exerciseRoutes from "../../exercises/routes/exercise.routes";

const router = Router();

// All workout routes require authentication
router.use(authenticate);

router.post("/", createWorkoutPlanHandler);

router.get("/", getAllWorkoutPlansHandler);

router.get("/:id", getWorkoutPlanByIdHandler);

router.patch("/:id", updateWorkoutPlanHandler);

router.delete("/:id", deleteWorkoutPlanHandler);
router.use("/:workoutPlanId/exercises", exerciseRoutes);

export default router;
