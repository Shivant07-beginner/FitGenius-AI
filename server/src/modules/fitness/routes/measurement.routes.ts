
import { Router } from "express";

import {
  createMeasurementHandler,
  getAllMeasurementsHandler,
  getMeasurementByIdHandler,
  updateMeasurementHandler,
  deleteMeasurementHandler,
} from "../controllers/measurement.controller";

import { authenticate } from "../../auth/middleware/auth.middleware";
import { getProgressSummaryHandler } from "../controllers/progress.controller";

const router = Router();

// Protect all measurement endpoints
router.use(authenticate);

// POST - Create measurement
router.post("/", createMeasurementHandler);

// GET - Get all measurements
router.get("/", getAllMeasurementsHandler);

router.get("/progress/summary", getProgressSummaryHandler);

// GET - Get measurement by ID
router.get("/:id", getMeasurementByIdHandler);

// PATCH - Update measurement
router.patch("/:id", updateMeasurementHandler);

// DELETE - Delete measurement
router.delete("/:id", deleteMeasurementHandler);

export default router;
