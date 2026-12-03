
import { Router } from "express";
import { authenticate } from "../../auth/middleware/auth.middleware";
import { getMuscleRecoveryHandler } from "../controllers/recovery.controller";

const router = Router();

router.use(authenticate);

router.get("/", getMuscleRecoveryHandler);

export default router;
