
import { NutritionRecommendationInput } from "../validators/nutrition.schema";

export interface NutritionCalculation {
  bmr: number;
  tdee: number;
  targetCalories: number;
  macros: {
    proteinGrams: number;
    fatGrams: number;
    carbohydrateGrams: number;
  };
  activityMultiplier: number;
  goalAdjustment: number;
  note: string;
}

const activityMultipliers = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
} as const;

const goalAdjustments = {
  weight_loss: -0.1,
  muscle_gain: 0.05,
  maintain_weight: 0,
} as const;

export const calculateNutritionRequirements = (
  input: NutritionRecommendationInput
): NutritionCalculation => {
  if (input.age < 18) {
    throw new Error(
      "Personalized calorie recommendations are not available for users under 18."
    );
  }

  const { age, sex, weightKg, heightCm, activityLevel, goalType } = input;

  // Mifflin-St Jeor equation
  const bmr =
    sex === "male"
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const activityMultiplier = activityMultipliers[activityLevel];

  const tdee = bmr * activityMultiplier;

  const goalAdjustment = goalAdjustments[goalType];

  const targetCalories = Math.round(
    tdee * (1 + goalAdjustment)
  );

  // Protein: approximately 1.6–1.8 g/kg
  const proteinGrams = Math.round(
    weightKg * 1.7
  );

  // Fat: approximately 25% of target calories
  const fatGrams = Math.round(
    (targetCalories * 0.25) / 9
  );

  // Remaining calories from carbohydrates
  const remainingCalories =
    targetCalories -
    proteinGrams * 4 -
    fatGrams * 9;

  const carbohydrateGrams = Math.max(
    0,
    Math.round(remainingCalories / 4)
  );

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories,
    macros: {
      proteinGrams,
      fatGrams,
      carbohydrateGrams,
    },
    activityMultiplier,
    goalAdjustment,
    note:
      "These values are approximate estimates for general fitness guidance, not medical nutrition advice.",
  };
};
