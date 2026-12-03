
import { Request, Response, NextFunction } from "express";

import { nutritionRecommendationSchema } from "../validators/nutrition.schema";

import {
  generateAndSaveNutritionPlan,
  getUserNutritionPlans,
  getNutritionPlanById,
  deleteNutritionPlan,
} from "../services/nutritionPlan.service";

import { AppError } from "../../../utils/AppError";

// Get authenticated user ID from authentication middleware
const getAuthenticatedUserId = (res: Response): string => {
  const userId = res.locals.userId;

  if (typeof userId !== "string" || !userId) {
    throw new AppError("Authentication required.", 401);
  }

  return userId;
};

// Create and save nutrition plan
export const createNutritionPlan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);

    const parsed = nutritionRecommendationSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues
          .map((issue) => issue.message)
          .join(", "),
        400
      );
    }

    const result = await generateAndSaveNutritionPlan(
      userId,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: "Nutrition plan generated and saved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get all nutrition plans
export const getNutritionPlans = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);

    const plans = await getUserNutritionPlans(userId);

    res.status(200).json({
      success: true,
      message: "Nutrition plans fetched successfully.",
      results: plans.length,
      data: {
        plans,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get nutrition plan by ID
export const getNutritionPlan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);
    const planId = req.params.planId;

    if (typeof planId !== "string") {
      throw new AppError("Invalid nutrition plan ID.", 400);
    }

    const plan = await getNutritionPlanById(
      userId,
      planId
    );

    res.status(200).json({
      success: true,
      message: "Nutrition plan fetched successfully.",
      data: {
        plan,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Delete nutrition plan
export const removeNutritionPlan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);
    const planId = req.params.planId;

    if (typeof planId !== "string") {
      throw new AppError("Invalid nutrition plan ID.", 400);
    }

    const result = await deleteNutritionPlan(
      userId,
      planId
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        id: result.id,
      },
    });
  } catch (error) {
    next(error);
  }
};
