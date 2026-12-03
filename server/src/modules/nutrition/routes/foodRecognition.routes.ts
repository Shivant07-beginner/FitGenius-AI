
import { Router } from "express";

import { authenticate } from "../../auth/middleware/auth.middleware";

import { uploadFoodImage } from "../middleware/foodImageUpload.middleware";

import { recognizeFoodController } from "../controllers/foodRecognition.controller";

import { foodRecognitionRateLimiter } from "../../../middlewares/rateLimit.middleware";

const router = Router();

router.post(
  "/recognize-food",
  authenticate,
  foodRecognitionRateLimiter,
  uploadFoodImage,
  recognizeFoodController
);

export default router;
