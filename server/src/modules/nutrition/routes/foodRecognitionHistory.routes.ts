
import { Router } from "express";
import { authenticate } from "../../auth/middleware/auth.middleware";

import {
  saveFoodRecognitionHistoryController,
  getFoodRecognitionHistoryController,
  getFoodRecognitionHistoryByIdController,
  deleteFoodRecognitionHistoryController,
  bulkDeleteFoodRecognitionHistoryController,
} from "../controllers/foodRecognitionHistory.controller";

const router = Router();

router.use(authenticate);

router.post("/", saveFoodRecognitionHistoryController);
router.get("/", getFoodRecognitionHistoryController);

// Keep bulk route before :historyId
router.delete("/bulk", bulkDeleteFoodRecognitionHistoryController);

router.get("/:historyId", getFoodRecognitionHistoryByIdController);
router.delete("/:historyId", deleteFoodRecognitionHistoryController);

export default router;
