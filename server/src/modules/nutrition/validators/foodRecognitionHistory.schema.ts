
import { z } from "zod";

const recognizedFoodSchema = z.object({
  foodName: z.string().trim().min(1).max(150),
  estimatedQuantity: z.number().positive(),
  unit: z.string().trim().min(1).max(30),
  calories: z.number().min(0),
  proteinGrams: z.number().min(0),
  carbohydrateGrams: z.number().min(0),
  fatGrams: z.number().min(0),
});

const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value;
  }, "Invalid date");

const round = (value: number) =>
  Math.round(value * 100) / 100;

export const saveFoodRecognitionHistorySchema = z.object({
  imageUrl: z.string().url().max(500).nullable().optional(),
  recognizedFoods: z.array(recognizedFoodSchema).min(1).max(30),
  totalCalories: z.number().min(0),
  totalProteinGrams: z.number().min(0),
  totalCarbohydrateGrams: z.number().min(0),
  totalFatGrams: z.number().min(0),
  confidence: z.number().min(0).max(1),
  notes: z.string().max(1000).nullable().optional(),
}).superRefine((data, ctx) => {
  const totals = [
    {
      field: "totalCalories",
      actual: data.totalCalories,
      expected: data.recognizedFoods.reduce(
        (sum, food) => sum + food.calories, 0
      ),
    },
    {
      field: "totalProteinGrams",
      actual: data.totalProteinGrams,
      expected: data.recognizedFoods.reduce(
        (sum, food) => sum + food.proteinGrams, 0
      ),
    },
    {
      field: "totalCarbohydrateGrams",
      actual: data.totalCarbohydrateGrams,
      expected: data.recognizedFoods.reduce(
        (sum, food) => sum + food.carbohydrateGrams, 0
      ),
    },
    {
      field: "totalFatGrams",
      actual: data.totalFatGrams,
      expected: data.recognizedFoods.reduce(
        (sum, food) => sum + food.fatGrams, 0
      ),
    },
  ];

  for (const total of totals) {
    if (Math.abs(round(total.actual) - round(total.expected)) > 0.01) {
      ctx.addIssue({
        code: "custom",
        path: [total.field],
        message: `${total.field} must equal the sum of recognized foods`,
      });
    }
  }
});

export const getFoodRecognitionHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().min(1).max(150).optional(),
  startDate: dateSchema.optional(),
  endDate: dateSchema.optional(),
}).refine(
  (data) =>
    !data.startDate ||
    !data.endDate ||
    data.startDate <= data.endDate,
  {
    message: "Start date cannot be after end date",
    path: ["startDate"],
  }
);

export const bulkDeleteFoodRecognitionHistorySchema = z.object({
  historyIds: z.array(
    z.string().uuid("Invalid history ID")
  )
    .min(1, "At least one history ID is required")
    .max(50, "Maximum 50 records can be deleted at once")
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Duplicate history IDs are not allowed"
    ),
});

export type SaveFoodRecognitionHistoryInput = z.infer<
  typeof saveFoodRecognitionHistorySchema
>;

export type GetFoodRecognitionHistoryQuery = z.infer<
  typeof getFoodRecognitionHistoryQuerySchema
>;

export type BulkDeleteFoodRecognitionHistoryInput = z.infer<
  typeof bulkDeleteFoodRecognitionHistorySchema
>;
