
import { z } from "zod";

const muscleGroups = [
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "legs",
  "core",
  "full_body",
] as const;

const equipmentTypes = [
  "bodyweight",
  "dumbbells",
  "barbell",
  "resistance_bands",
  "machines",
  "kettlebell",
  "pull_up_bar",
] as const;

export const recommendationSchema = z.object({
  equipment: z.array(z.enum(equipmentTypes))
    .min(1)
    .max(7)
    .default(["bodyweight"]),

  experienceLevel: z.enum([
    "beginner",
    "intermediate",
    "advanced",
  ]).default("beginner"),

  daysPerWeek: z.number().int().min(1).max(7).default(3),

  durationWeeks: z.number().int().min(1).max(52).default(4),

  focusMuscles: z.array(z.enum(muscleGroups))
    .max(8)
    .default(["full_body"]),
});

export type RecommendationInput = z.infer<typeof recommendationSchema>;
