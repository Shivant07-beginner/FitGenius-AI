
import { Request, Response, NextFunction } from "express";
import { recommendationSchema } from "../validators/recommendation.schema";
import { generateWorkoutRecommendation } from "../services/recommendation.service";
import {
  generateAndSaveWorkoutRecommendation,
} from "../services/recommendation.service";

export const generateRecommendationHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    const validation = recommendationSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid recommendation input",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const recommendation = await generateWorkoutRecommendation(
      userId,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Workout recommendation generated successfully",
      data: recommendation,
    });
  } catch (error) {
    next(error);
  }
};

export const saveRecommendationHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    const validation = recommendationSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid recommendation input",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await generateAndSaveWorkoutRecommendation(
      userId,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "AI recommended workout plan saved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
