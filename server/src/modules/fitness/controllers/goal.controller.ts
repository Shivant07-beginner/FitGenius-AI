
import { Request, Response, NextFunction } from "express";
import {
  createGoal,
  getAllGoals,
  getGoalById,
  updateGoal,
  deleteGoal,
} from "../services/goal.service";
import {
  createGoalSchema,
  updateGoalSchema,
} from "../validators/goal.schema";

export const createGoalHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const input = createGoalSchema.parse(req.body);
    const userId = res.locals.userId;

    const goal = await createGoal(userId, input);

    res.status(201).json({
      success: true,
      message: "Fitness goal created successfully",
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllGoalsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const goals = await getAllGoals(res.locals.userId);

    res.status(200).json({
      success: true,
      data: goals,
    });
  } catch (error) {
    next(error);
  }
};

export const getGoalByIdHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const goal = await getGoalById(
      res.locals.userId,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

export const updateGoalHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const input = updateGoalSchema.parse(req.body);

    const goal = await updateGoal(
      res.locals.userId,
      req.params.id as string,
      input
    );

    res.status(200).json({
      success: true,
      message: "Fitness goal updated successfully",
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteGoalHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await deleteGoal(res.locals.userId, req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Fitness goal deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
