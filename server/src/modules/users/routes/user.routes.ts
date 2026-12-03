import { Router } from "express";
import { getMyProfile } from "../controllers/user.controller";
import { authenticate } from "../../auth/middleware/auth.middleware";

const router = Router();

router.get("/me", authenticate, getMyProfile);

export default router;