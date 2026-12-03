
import { Router } from "express";

import {
  createExerciseHandler,
  getAllExercisesHandler,
  getExerciseByIdHandler,
  updateExerciseHandler,
  deleteExerciseHandler,
} from "../controllers/exercise.controller";

import { authenticate } from "../../auth/middleware/auth.middleware";

const router = Router({
  mergeParams: true,
});

// All exercise routes require authentication
router.use(authenticate);

// CREATE EXERCISE
router.post("/", createExerciseHandler);

// GET ALL EXERCISES
router.get("/", getAllExercisesHandler);

// GET EXERCISE BY ID
router.get("/:exerciseId", getExerciseByIdHandler);

// UPDATE EXERCISE
router.patch("/:exerciseId", updateExerciseHandler);

// DELETE EXERCISE
router.delete("/:exerciseId", deleteExerciseHandler);

export default router;
