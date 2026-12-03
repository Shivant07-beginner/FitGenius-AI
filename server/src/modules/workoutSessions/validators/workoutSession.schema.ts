
import { z } from "zod";

export const startWorkoutSchema = z.object({
  workoutPlanId: z.string().uuid(),
  dayNumber: z.number().int().min(1).max(7).optional(),
  notes: z.string().max(2000).optional(),
});

export const createSetSchema = z.object({
  setNumber: z.number().int().min(1).max(100),
  weightKg: z.number().min(0).max(1000).default(0),
  reps: z.number().int().min(0).max(1000),
  isCompleted: z.boolean().default(true),
});

export const updateSetSchema = z.object({
  weightKg: z.number().min(0).max(1000).optional(),
  reps: z.number().int().min(0).max(1000).optional(),
  isCompleted: z.boolean().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

export const completeWorkoutSchema = z.object({
  notes: z.string().max(2000).optional(),
});

export type StartWorkoutInput = z.infer<typeof startWorkoutSchema>;
export type CreateSetInput = z.infer<typeof createSetSchema>;
export type UpdateSetInput = z.infer<typeof updateSetSchema>;
