
import { z } from "zod";

const mealTypes = [
  "breakfast",
  "lunch",
  "snack",
  "dinner",
] as const;

const dateSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}$/,
  "Date must be in YYYY-MM-DD format."
).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}, "Invalid calendar date.");

export const createNutritionEntrySchema = z.object({
  entryDate: dateSchema,

  mealType: z.enum(mealTypes),

  foodName: z.string()
    .trim()
    .min(2, "Food name must contain at least 2 characters.")
    .max(150, "Food name cannot exceed 150 characters."),

  quantity: z.number()
    .positive("Quantity must be greater than zero.")
    .max(100000),

  unit: z.string()
    .trim()
    .min(1)
    .max(30),

  calories: z.number()
    .min(0)
    .max(100000),

  proteinGrams: z.number()
    .min(0)
    .max(10000),

  carbohydrateGrams: z.number()
    .min(0)
    .max(10000),

  fatGrams: z.number()
    .min(0)
    .max(10000),

  notes: z.string()
    .trim()
    .max(500)
    .nullable()
    .optional(),
});

export const updateNutritionEntrySchema =
  createNutritionEntrySchema.partial().extend({
    entryDate: dateSchema.optional(),
  });

export const nutritionEntryIdSchema = z.object({
  entryId: z.string().uuid("Invalid nutrition entry ID."),
});

export const nutritionDateQuerySchema = z.object({
  date: dateSchema.optional(),
});

export type CreateNutritionEntryInput =
  z.infer<typeof createNutritionEntrySchema>;

export type UpdateNutritionEntryInput =
  z.infer<typeof updateNutritionEntrySchema>;
