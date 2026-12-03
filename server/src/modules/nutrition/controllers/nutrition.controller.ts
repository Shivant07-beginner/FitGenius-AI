
import { Request, Response, NextFunction } from "express";

import { nutritionRecommendationSchema } from "../validators/nutrition.schema";
import { calculateNutritionRequirements } from "../services/nutrition.service";
import { generateMealRecommendations } from "../services/mealRecommendation.service";
import { AppError } from "../../../utils/AppError";

export const generateNutritionRecommendation = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = nutritionRecommendationSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues
          .map((issue) => issue.message)
          .join(", "),
        400
      );
    }

    const input = parsed.data;

    const calculation = calculateNutritionRequirements(input);

    const mealRecommendations = generateMealRecommendations(input);

    res.status(200).json({
      success: true,
      message: "Nutrition recommendations generated successfully",
      data: {
        calculation,
        mealRecommendations,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};
