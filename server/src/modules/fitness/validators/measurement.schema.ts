
import { z } from "zod";

export const createMeasurementSchema = z.object({
  weightKg: z.number().positive().max(500),

  waistCm: z.number().positive().max(300).nullable().optional(),

  chestCm: z.number().positive().max(300).nullable().optional(),

  hipCm: z.number().positive().max(300).nullable().optional(),

  bodyFatPercentage: z.number().positive().max(75).nullable().optional(),

  recordedAt: z.string().datetime().optional(),
});

export const updateMeasurementSchema = z.object({
  weightKg: z.number().positive().max(500).optional(),

  waistCm: z.number().positive().max(300).nullable().optional(),

  chestCm: z.number().positive().max(300).nullable().optional(),

  hipCm: z.number().positive().max(300).nullable().optional(),

  bodyFatPercentage: z.number().positive().max(75).nullable().optional(),

  recordedAt: z.string().datetime().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  }
);

export type CreateMeasurementInput = z.infer<
  typeof createMeasurementSchema
>;

export type UpdateMeasurementInput = z.infer<
  typeof updateMeasurementSchema
>;
