
import {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  createWorkoutPlan,
  getAllWorkoutPlans,
  getWorkoutPlanById,
  updateWorkoutPlan,
  deleteWorkoutPlan,
} from "../services/workout.service";

import {
  createWorkoutPlanSchema,
  updateWorkoutPlanSchema,
} from "../validators/workout.schema";

import { AppError } from "../../../utils/AppError";

// CREATE
export const createWorkoutPlanHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const input = createWorkoutPlanSchema.parse(req.body);

    const userId = res.locals.userId as string;

    const workoutPlan = await createWorkoutPlan(
      userId,
      input
    );

    res.status(201).json({
      success: true,
      message: "Workout plan created successfully",
      data: workoutPlan,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL
export const getAllWorkoutPlansHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId as string;

    const workoutPlans = await getAllWorkoutPlans(userId);

    res.status(200).json({
      success: true,
      message: "Workout plans fetched successfully",
      data: workoutPlans,
    });
  } catch (error) {
    next(error);
  }
};

// GET BY ID
export const getWorkoutPlanByIdHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const paramId = req.params.id;

    const workoutPlanId = Array.isArray(paramId)
      ? paramId[0]
      : paramId;

    if (!workoutPlanId) {
      throw new AppError("Workout plan ID is required", 400);
    }

    const userId = res.locals.userId as string;

    const workoutPlan = await getWorkoutPlanById(
      userId,
      workoutPlanId
    );

    res.status(200).json({
      success: true,
      message: "Workout plan fetched successfully",
      data: workoutPlan,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE
export const updateWorkoutPlanHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const paramId = req.params.id;

    const workoutPlanId = Array.isArray(paramId)
      ? paramId[0]
      : paramId;

    if (!workoutPlanId) {
      throw new AppError("Workout plan ID is required", 400);
    }

    const input = updateWorkoutPlanSchema.parse(req.body);

    const userId = res.locals.userId as string;

    const workoutPlan = await updateWorkoutPlan(
      userId,
      workoutPlanId,
      input
    );

    res.status(200).json({
      success: true,
      message: "Workout plan updated successfully",
      data: workoutPlan,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE
export const deleteWorkoutPlanHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const paramId = req.params.id;

    const workoutPlanId = Array.isArray(paramId)
      ? paramId[0]
      : paramId;

    if (!workoutPlanId) {
      throw new AppError("Workout plan ID is required", 400);
    }

    const userId = res.locals.userId as string;

    await deleteWorkoutPlan(userId, workoutPlanId);

    res.status(200).json({
      success: true,
      message: "Workout plan deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
