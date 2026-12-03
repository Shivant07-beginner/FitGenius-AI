
import { Router } from "express";
import {
  createGoalHandler,
  getAllGoalsHandler,
  getGoalByIdHandler,
  updateGoalHandler,
  deleteGoalHandler,
} from "../controllers/goal.controller";

import { authenticate } from "../../auth/middleware/auth.middleware";

const router = Router();

// All routes below require authentication
router.use(authenticate);

// Create a fitness goal
router.post("/", createGoalHandler);

// Get all fitness goals
router.get("/", getAllGoalsHandler);

// Get a specific fitness goal
router.get("/:id", getGoalByIdHandler);

// Update a fitness goal
router.patch("/:id", updateGoalHandler);

// Delete a fitness goal
router.delete("/:id", deleteGoalHandler);

export default router;
