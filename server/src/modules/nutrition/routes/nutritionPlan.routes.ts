
import { Router } from "express";

import { authenticate } from "../../auth/middleware/auth.middleware";

import {
  createNutritionPlan,
  getNutritionPlans,
  getNutritionPlan,
  removeNutritionPlan,
} from "../controllers/nutritionPlan.controller";

const router = Router();

// All nutrition plan routes require authentication.
router.use(authenticate);

// Create and save nutrition plan
router.post("/", createNutritionPlan);

// Get all nutrition plans of logged-in user
router.get("/", getNutritionPlans);

// Get a specific nutrition plan
router.get("/:planId", getNutritionPlan);

// Delete a nutrition plan
router.delete("/:planId", removeNutritionPlan);

export default router;
