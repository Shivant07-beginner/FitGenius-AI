
import { Op } from "sequelize";

import {
  FitnessGoal,
  BodyMeasurement,
  WorkoutSession,
  NutritionEntry,
  NutritionPlan,
} from "../../../models";

import { AppError } from "../../../utils/AppError";

import { getMuscleRecovery } from "../../fitness/services/recovery.service";
import { getDailyNutritionSummary } from "../../nutrition/services/nutritionTracking.service";

export const getAIUserContext = async (userId: string) => {
  if (!userId) {
    throw new AppError("User authentication required.", 401);
  }

  const today = new Date().toISOString().slice(0, 10);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

  const startDate = sevenDaysAgo.toISOString().slice(0, 10);

  const [
    fitnessGoals,
    bodyMeasurements,
    workoutSessions,
    nutritionEntries,
    activeNutritionPlan,
    dailyNutrition,
    muscleRecovery,
  ] = await Promise.all([
    FitnessGoal.findAll({
      where: {
        userId,
        isActive: true,
      },
      order: [["createdAt", "DESC"]],
    }),

    BodyMeasurement.findAll({
      where: { userId },
      order: [["recordedAt", "DESC"]],
      limit: 5,
    }),

    WorkoutSession.findAll({
      where: { userId },
      order: [["startedAt", "DESC"]],
      limit: 10,
    }),

    NutritionEntry.findAll({
      where: {
        userId,
        entryDate: {
          [Op.between]: [startDate, today],
        },
      },
      order: [
        ["entryDate", "DESC"],
        ["createdAt", "DESC"],
      ],
    }),

    NutritionPlan.findOne({
      where: {
        userId,
        isActive: true,
      },
      order: [["createdAt", "DESC"]],
    }),

    getDailyNutritionSummary(userId, today),

    getMuscleRecovery(userId),
  ]);

  const measurements = bodyMeasurements.map((item) => ({
    weightKg: Number(item.weightKg),
    waistCm:
      item.waistCm === null ? null : Number(item.waistCm),
    chestCm:
      item.chestCm === null ? null : Number(item.chestCm),
    hipCm:
      item.hipCm === null ? null : Number(item.hipCm),
    bodyFatPercentage:
      item.bodyFatPercentage === null
        ? null
        : Number(item.bodyFatPercentage),
    recordedAt: item.recordedAt,
  }));

  const nutrition = nutritionEntries.map((item) => ({
    entryDate: item.entryDate,
    mealType: item.mealType,
    foodName: item.foodName,
    quantity: Number(item.quantity),
    unit: item.unit,
    calories: Number(item.calories),
    proteinGrams: Number(item.proteinGrams),
    carbohydrateGrams: Number(item.carbohydrateGrams),
    fatGrams: Number(item.fatGrams),
  }));

  const workouts = workoutSessions.map((item) => ({
    workoutPlanId: item.workoutPlanId,
    status: item.status,
    startedAt: item.startedAt,
    completedAt: item.completedAt,
    durationSeconds: item.durationSeconds,
    notes: item.notes,
  }));

  const goals = fitnessGoals.map((item) => ({
    goalType: item.goalType,
    targetWeightKg:
      item.targetWeightKg === null
        ? null
        : Number(item.targetWeightKg),
    targetDate: item.targetDate,
    description: item.description,
  }));

  const nutritionPlan = activeNutritionPlan
    ? {
        name: activeNutritionPlan.name,
        goalType: activeNutritionPlan.goalType,
        dietaryPreference: activeNutritionPlan.dietaryPreference,
        targetCalories: Number(activeNutritionPlan.targetCalories),
        proteinGrams: Number(activeNutritionPlan.proteinGrams),
        carbohydrateGrams: Number(
          activeNutritionPlan.carbohydrateGrams
        ),
        fatGrams: Number(activeNutritionPlan.fatGrams),
        mealsPerDay: activeNutritionPlan.mealsPerDay,
        meals: activeNutritionPlan.meals,
      }
    : null;

  return {
    generatedAt: new Date().toISOString(),

    fitnessGoals: goals,

    bodyMeasurements: measurements,

    workoutHistory: workouts,

    nutritionHistory: nutrition,

    activeNutritionPlan: nutritionPlan,

    dailyNutrition,

    muscleRecovery,

    dataAvailability: {
      hasFitnessGoals: goals.length > 0,
      hasBodyMeasurements: measurements.length > 0,
      hasWorkoutHistory: workouts.length > 0,
      hasNutritionHistory: nutrition.length > 0,
      hasActiveNutritionPlan: nutritionPlan !== null,
      hasDailyNutritionEntries: dailyNutrition.entriesCount > 0,
      hasMuscleRecoveryData: muscleRecovery.muscles.some(
        (muscle) => muscle.lastTrainedAt !== null
      ),
    },
  };
};
