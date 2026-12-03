
import { Router } from "express";

import { authenticate } from "../../auth/middleware/auth.middleware";

import {
  generateNutritionRecommendation,
} from "../controllers/nutrition.controller";

const router = Router();

router.use(authenticate);

router.post(
  "/calculate",
  generateNutritionRecommendation
);

export default router;
