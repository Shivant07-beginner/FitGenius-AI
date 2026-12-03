
import { Router } from "express";
import { authenticate } from "../../auth/middleware/auth.middleware";

import {
  generateRecommendationHandler,
  saveRecommendationHandler,
} from "../controllers/recommendation.controller";

const router = Router();

router.use(authenticate);

router.post("/", generateRecommendationHandler);

router.post("/save", saveRecommendationHandler);

export default router;
