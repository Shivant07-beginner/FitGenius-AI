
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

// CREATE EXERCISE
export const createExerciseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Exercise name must contain at least 2 characters")
    .max(120, "Exercise name cannot exceed 120 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .nullable()
    .optional(),

  muscleGroup: z
    .enum(muscleGroups)
    .optional(),

  sets: z
    .number()
    .int()
    .min(1)
    .max(20)
    .optional(),

  reps: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional(),

  restSeconds: z
    .number()
    .int()
    .min(0)
    .max(600)
    .optional(),

  dayNumber: z
    .number()
    .int()
    .min(1)
    .max(7)
    .optional(),

  sortOrder: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional(),
});

// UPDATE EXERCISE
export const updateExerciseSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(120)
      .optional(),

    description: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .optional(),

    muscleGroup: z
      .enum(muscleGroups)
      .optional(),

    sets: z
      .number()
      .int()
      .min(1)
      .max(20)
      .optional(),

    reps: z
      .number()
      .int()
      .min(1)
      .max(100)
      .optional(),

    restSeconds: z
      .number()
      .int()
      .min(0)
      .max(600)
      .optional(),

    dayNumber: z
      .number()
      .int()
      .min(1)
      .max(7)
      .optional(),

    sortOrder: z
      .number()
      .int()
      .min(1)
      .max(100)
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

// TYPES
export type CreateExerciseInput =
  z.infer<typeof createExerciseSchema>;

export type UpdateExerciseInput =
  z.infer<typeof updateExerciseSchema>;
