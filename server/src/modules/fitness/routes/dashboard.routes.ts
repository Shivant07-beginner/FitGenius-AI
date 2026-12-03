
import { Router } from "express";
import { authenticate } from "../../auth/middleware/auth.middleware";
import { getFitnessDashboardHandler } from "../controllers/dashboard.controller";

const router = Router();

router.use(authenticate);

router.get("/", getFitnessDashboardHandler);

export default router;
