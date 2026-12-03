import { z } from "zod";

const goalTypes = [
  "weight_loss",
  "muscle_gain",
  "maintain_weight",
  "improve_fitness",
] as const;

export const createGoalSchema = z.object({
  goalType: z.enum(goalTypes),

  targetWeightKg: z
    .number()
    .positive("Target weight must be positive")
    .max(500)
    .nullable()
    .optional(),

  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .nullable()
    .optional(),

  description: z
    .string()
    .trim()
    .max(1000)
    .nullable()
    .optional(),
});

export const updateGoalSchema = z
  .object({
    goalType: z.enum(goalTypes).optional(),

    targetWeightKg: z
      .number()
      .positive()
      .max(500)
      .nullable()
      .optional(),

    targetDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional(),

    description: z
      .string()
      .trim()
      .max(1000)
      .nullable()
      .optional(),

    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;