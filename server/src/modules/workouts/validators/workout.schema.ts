
import { z } from "zod";

const goalTypes = [
  "weight_loss",
  "muscle_gain",
  "maintain_weight",
  "improve_fitness",
] as const;

const difficultyLevels = [
  "beginner",
  "intermediate",
  "advanced",
] as const;

export const createWorkoutPlanSchema = z.object({
  name: z.string().trim().min(3).max(120),

  description: z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .optional(),

  goalType: z.enum(goalTypes).optional(),

  difficulty: z.enum(difficultyLevels).optional(),

  durationWeeks: z.number().int().min(1).max(52).optional(),

  daysPerWeek: z.number().int().min(1).max(7).optional(),
});

export const updateWorkoutPlanSchema = z
  .object({
    name: z.string().trim().min(3).max(120).optional(),

    description: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .optional(),

    goalType: z.enum(goalTypes).optional(),

    difficulty: z.enum(difficultyLevels).optional(),

    durationWeeks: z.number().int().min(1).max(52).optional(),

    daysPerWeek: z.number().int().min(1).max(7).optional(),

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export type CreateWorkoutPlanInput =
  z.infer<typeof createWorkoutPlanSchema>;

export type UpdateWorkoutPlanInput =
  z.infer<typeof updateWorkoutPlanSchema>;
