import { Router } from "express";
import { authenticate } from "../../auth/middleware/auth.middleware";
import { getWorkoutAnalyticsHandler } from "../controllers/analytics.controller";

const router = Router();

router.use(authenticate);

router.get("/", getWorkoutAnalyticsHandler);

export default router;