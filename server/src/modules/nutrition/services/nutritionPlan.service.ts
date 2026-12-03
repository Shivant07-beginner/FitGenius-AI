
import { sequelize } from "../../../config/database";
import { NutritionPlan } from "../../../models";

import {
  NutritionRecommendationInput,
} from "../validators/nutrition.schema";

import {
  calculateNutritionRequirements,
  NutritionCalculation,
} from "./nutrition.service";

import {
  generateMealRecommendations,
} from "./mealRecommendation.service";

import { AppError } from "../../../utils/AppError";

interface SavedNutritionPlanResult {
  nutritionPlan: NutritionPlan;
  calculation: NutritionCalculation;
  mealRecommendations: {
    meals: NutritionPlan["meals"];
    estimatedTotals: NutritionPlan["estimatedTotals"];
    note: string;
  };
  savedAt: Date;
}

// GENERATE AND SAVE NUTRITION PLAN
export const generateAndSaveNutritionPlan = async (
  userId: string,
  input: NutritionRecommendationInput
): Promise<SavedNutritionPlanResult> => {
  if (!userId) {
    throw new AppError("User authentication required.", 401);
  }

  if (input.age < 18) {
    throw new AppError(
      "Nutrition plans with calorie targets are not available for users under 18.",
      400
    );
  }

  const calculation = calculateNutritionRequirements(input);

  const mealRecommendations = generateMealRecommendations(input);

  const nutritionPlan = await sequelize.transaction(
    async (transaction) => {
      // Deactivate the user's previous active nutrition plans.
      await NutritionPlan.update(
        {
          isActive: false,
        },
        {
          where: {
            userId,
            isActive: true,
          },
          transaction,
        }
      );

      // Create the new active nutrition plan.
      const newPlan = await NutritionPlan.create(
        {
          userId,
          name: `FitGenius AI - ${input.goalType}`,
          goalType: input.goalType,
          dietaryPreference: input.dietaryPreference,

          age: input.age,
          sex: input.sex,
          weightKg: input.weightKg,
          heightCm: input.heightCm,
          activityLevel: input.activityLevel,

          targetCalories: calculation.targetCalories,
          proteinGrams: calculation.macros.proteinGrams,
          carbohydrateGrams:
            calculation.macros.carbohydrateGrams,
          fatGrams: calculation.macros.fatGrams,

          mealsPerDay: input.mealsPerDay,
          meals: mealRecommendations.meals,
          estimatedTotals: mealRecommendations.estimatedTotals,

          isActive: true,
        },
        {
          transaction,
        }
      );

      return newPlan;
    }
  );

  return {
    nutritionPlan,
    calculation,

    mealRecommendations: {
      meals: nutritionPlan.meals,
      estimatedTotals: nutritionPlan.estimatedTotals,
      note: mealRecommendations.note,
    },

    savedAt: nutritionPlan.createdAt,
  };
};

// GET ALL USER NUTRITION PLANS
export const getUserNutritionPlans = async (
  userId: string
): Promise<NutritionPlan[]> => {
  if (!userId) {
    throw new AppError("User authentication required.", 401);
  }

  return NutritionPlan.findAll({
    where: {
      userId,
    },
    order: [["createdAt", "DESC"]],
  });
};

// GET NUTRITION PLAN BY ID
export const getNutritionPlanById = async (
  userId: string,
  planId: string
): Promise<NutritionPlan> => {
  const plan = await NutritionPlan.findOne({
    where: {
      id: planId,
      userId,
    },
  });

  if (!plan) {
    throw new AppError("Nutrition plan not found.", 404);
  }

  return plan;
};

// DELETE NUTRITION PLAN
export const deleteNutritionPlan = async (
  userId: string,
  planId: string
): Promise<{ id: string; message: string }> => {
  const plan = await NutritionPlan.findOne({
    where: {
      id: planId,
      userId,
    },
  });

  if (!plan) {
    throw new AppError("Nutrition plan not found.", 404);
  }

  await plan.destroy();

  return {
    id: plan.id,
    message: "Nutrition plan deleted successfully.",
  };
};
