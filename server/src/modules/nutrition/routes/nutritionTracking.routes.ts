
import { Router } from "express";

import { authenticate } from "../../auth/middleware/auth.middleware";

import {
  addNutritionEntry,
  getNutritionEntries,
  getNutritionSummary,
  editNutritionEntry,
  removeNutritionEntry,
} from "../controllers/nutritionTracking.controller";

const router = Router();

router.use(authenticate);

router.post("/entries", addNutritionEntry);

router.get("/entries", getNutritionEntries);

router.get("/summary", getNutritionSummary);

router.patch("/entries/:entryId", editNutritionEntry);

router.delete("/entries/:entryId", removeNutritionEntry);

export default router;
