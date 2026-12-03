
import {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  createExercise,
  getAllExercises,
  getExerciseById,
  updateExercise,
  deleteExercise,
} from "../services/exercise.service";

import {
  createExerciseSchema,
  updateExerciseSchema,
} from "../validators/exercise.schema";

import { AppError } from "../../../utils/AppError";

// Extract and validate route parameters
const getRouteIds = (req: Request) => {
  const workoutPlanParam = req.params.workoutPlanId;
  const exerciseParam = req.params.exerciseId;

  const workoutPlanId = Array.isArray(workoutPlanParam)
    ? workoutPlanParam[0]
    : workoutPlanParam;

  const exerciseId = Array.isArray(exerciseParam)
    ? exerciseParam[0]
    : exerciseParam;

  if (!workoutPlanId) {
    throw new AppError("Workout plan ID is required", 400);
  }

  return { workoutPlanId, exerciseId };
};

// CREATE EXERCISE
export const createExerciseHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { workoutPlanId } = getRouteIds(req);

    const input = createExerciseSchema.parse(req.body);

    const userId = res.locals.userId as string;

    const exercise = await createExercise(
      userId,
      workoutPlanId,
      input
    );

    res.status(201).json({
      success: true,
      message: "Exercise created successfully",
      data: exercise,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL EXERCISES
export const getAllExercisesHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { workoutPlanId } = getRouteIds(req);

    const userId = res.locals.userId as string;

    const exercises = await getAllExercises(
      userId,
      workoutPlanId
    );

    res.status(200).json({
      success: true,
      message: "Exercises fetched successfully",
      data: exercises,
    });
  } catch (error) {
    next(error);
  }
};

// GET EXERCISE BY ID
export const getExerciseByIdHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { workoutPlanId, exerciseId } = getRouteIds(req);

    if (!exerciseId) {
      throw new AppError("Exercise ID is required", 400);
    }

    const userId = res.locals.userId as string;

    const exercise = await getExerciseById(
      userId,
      workoutPlanId,
      exerciseId
    );

    res.status(200).json({
      success: true,
      message: "Exercise fetched successfully",
      data: exercise,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE EXERCISE
export const updateExerciseHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { workoutPlanId, exerciseId } = getRouteIds(req);

    if (!exerciseId) {
      throw new AppError("Exercise ID is required", 400);
    }

    const input = updateExerciseSchema.parse(req.body);

    const userId = res.locals.userId as string;

    const exercise = await updateExercise(
      userId,
      workoutPlanId,
      exerciseId,
      input
    );

    res.status(200).json({
      success: true,
      message: "Exercise updated successfully",
      data: exercise,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE EXERCISE
export const deleteExerciseHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { workoutPlanId, exerciseId } = getRouteIds(req);

    if (!exerciseId) {
      throw new AppError("Exercise ID is required", 400);
    }

    const userId = res.locals.userId as string;

    await deleteExercise(
      userId,
      workoutPlanId,
      exerciseId
    );

    res.status(200).json({
      success: true,
      message: "Exercise deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
