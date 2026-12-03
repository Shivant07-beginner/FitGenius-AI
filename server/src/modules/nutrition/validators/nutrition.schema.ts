
import { z } from "zod";

const dietaryPreferences = [
  "vegetarian",
  "eggetarian",
  "vegan",
  "non_vegetarian",
] as const;

const activityLevels = [
  "sedentary",
  "lightly_active",
  "moderately_active",
  "very_active",
  "extra_active",
] as const;

const nutritionGoals = [
  "weight_loss",
  "muscle_gain",
  "maintain_weight",
] as const;

export const nutritionRecommendationSchema = z.object({
  age: z.number().int()
  .min(18, "Nutrition plans are available only for adults aged 18 or above.")
  .max(100, "Age cannot exceed 100."),

  sex: z.enum(["male", "female"]),

  weightKg: z.number().min(25).max(300),

  heightCm: z.number().min(100).max(250),

  activityLevel: z.enum(activityLevels),

  goalType: z.enum(nutritionGoals),

  dietaryPreference: z.enum(dietaryPreferences),

  mealsPerDay: z.number().int().min(2).max(6).default(4),

  allergies: z.array(
    z.string().trim().min(1).max(100)
  ).max(20).default([]),

  excludedFoods: z.array(
    z.string().trim().min(1).max(100)
  ).max(50).default([]),
});

export type NutritionRecommendationInput = z.infer<
  typeof nutritionRecommendationSchema
>;
