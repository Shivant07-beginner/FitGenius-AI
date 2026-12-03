
import { NutritionEntry, NutritionPlan } from "../../../models";
import { AppError } from "../../../utils/AppError";

import {
  CreateNutritionEntryInput,
  UpdateNutritionEntryInput,
} from "../validators/nutritionEntry.schema";

export interface DailyNutritionTotals {
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

export interface DailyNutritionSummary {
  date: string;
  consumed: DailyNutritionTotals;
  targets: DailyNutritionTotals | null;
  remaining: DailyNutritionTotals | null;
  progress: {
    caloriesPercentage: number | null;
    proteinPercentage: number | null;
    carbohydratePercentage: number | null;
    fatPercentage: number | null;
  };
  mealBreakdown: Record<string, DailyNutritionTotals>;
  entriesCount: number;
}

const emptyTotals = (): DailyNutritionTotals => ({
  calories: 0,
  proteinGrams: 0,
  carbohydrateGrams: 0,
  fatGrams: 0,
});

const calculatePercentage = (
  consumed: number,
  target: number
): number | null => {
  if (target <= 0) return null;
  return Math.round((consumed / target) * 100);
};

const calculateRemaining = (
  consumed: DailyNutritionTotals,
  targets: DailyNutritionTotals
): DailyNutritionTotals => ({
  calories: Math.round((targets.calories - consumed.calories) * 100) / 100,
  proteinGrams: Math.round((targets.proteinGrams - consumed.proteinGrams) * 100) / 100,
  carbohydrateGrams: Math.round((targets.carbohydrateGrams - consumed.carbohydrateGrams) * 100) / 100,
  fatGrams: Math.round((targets.fatGrams - consumed.fatGrams) * 100) / 100,
});

const calculateTargets = (
  plan: NutritionPlan
): DailyNutritionTotals => ({
  calories: Number(plan.targetCalories),
  proteinGrams: Number(plan.proteinGrams),
  carbohydrateGrams: Number(plan.carbohydrateGrams),
  fatGrams: Number(plan.fatGrams),
});

// CREATE NUTRITION ENTRY
export const createNutritionEntry = async (
  userId: string,
  input: CreateNutritionEntryInput
): Promise<NutritionEntry> => {
  try {
    if (!userId) {
      throw new AppError("Authenticated user ID is missing.", 401);
    }

    const entry = await NutritionEntry.create({
      userId,
      entryDate: input.entryDate,
      mealType: input.mealType,
      foodName: input.foodName,
      quantity: input.quantity,
      unit: input.unit,
      calories: input.calories,
      proteinGrams: input.proteinGrams,
      carbohydrateGrams: input.carbohydrateGrams,
      fatGrams: input.fatGrams,
      notes: input.notes ?? null,
    });

    return entry;
  } catch (error) {
    const dbError = error as {
      name?: string;
      message?: string;
      original?: {
        code?: string;
        errno?: number;
        sqlMessage?: string;
        sqlState?: string;
      };
      sql?: string;
    };

    console.error("NUTRITION ENTRY INSERT FAILED");
    console.error("User ID:", userId);
    console.error("Error:", dbError.name);
    console.error("Message:", dbError.message);
    console.error("MySQL code:", dbError.original?.code);
    console.error("MySQL message:", dbError.original?.sqlMessage);
    console.error("SQL state:", dbError.original?.sqlState);
    console.error("Failed SQL:", dbError.sql);

    throw error;
  }
};

// GET ENTRIES BY DATE
export const getNutritionEntriesByDate = async (
  userId: string,
  date: string
): Promise<NutritionEntry[]> => {
  return NutritionEntry.findAll({
    where: { userId, entryDate: date },
    order: [
      ["mealType", "ASC"],
      ["createdAt", "ASC"],
    ],
  });
};

// UPDATE NUTRITION ENTRY
export const updateNutritionEntry = async (
  userId: string,
  entryId: string,
  input: UpdateNutritionEntryInput
): Promise<NutritionEntry> => {
  const entry = await NutritionEntry.findOne({
    where: { id: entryId, userId },
  });

  if (!entry) {
    throw new AppError("Nutrition entry not found.", 404);
  }

  await entry.update(input);
  return entry;
};

// DELETE NUTRITION ENTRY
export const deleteNutritionEntry = async (
  userId: string,
  entryId: string
): Promise<{ id: string; message: string }> => {
  const entry = await NutritionEntry.findOne({
    where: { id: entryId, userId },
  });

  if (!entry) {
    throw new AppError("Nutrition entry not found.", 404);
  }

  await entry.destroy();

  return {
    id: entry.id,
    message: "Nutrition entry deleted successfully.",
  };
};

// GET DAILY NUTRITION SUMMARY
export const getDailyNutritionSummary = async (
  userId: string,
  date: string
): Promise<DailyNutritionSummary> => {
  const [entries, activePlan] = await Promise.all([
    NutritionEntry.findAll({
      where: { userId, entryDate: date },
      order: [["createdAt", "ASC"]],
    }),

    NutritionPlan.findOne({
      where: { userId, isActive: true },
      order: [["createdAt", "DESC"]],
    }),
  ]);

  const consumed = emptyTotals();

  const mealBreakdown: Record<string, DailyNutritionTotals> = {
    breakfast: emptyTotals(),
    lunch: emptyTotals(),
    snack: emptyTotals(),
    dinner: emptyTotals(),
  };

  for (const entry of entries) {
    const calories = Number(entry.calories);
    const protein = Number(entry.proteinGrams);
    const carbs = Number(entry.carbohydrateGrams);
    const fat = Number(entry.fatGrams);

    consumed.calories += calories;
    consumed.proteinGrams += protein;
    consumed.carbohydrateGrams += carbs;
    consumed.fatGrams += fat;

    const meal = mealBreakdown[entry.mealType];

    if (meal) {
      meal.calories += calories;
      meal.proteinGrams += protein;
      meal.carbohydrateGrams += carbs;
      meal.fatGrams += fat;
    }
  }

  for (const key of Object.keys(consumed) as Array<keyof DailyNutritionTotals>) {
    consumed[key] = Math.round(consumed[key] * 100) / 100;
  }

  for (const meal of Object.values(mealBreakdown)) {
    for (const key of Object.keys(meal) as Array<keyof DailyNutritionTotals>) {
      meal[key] = Math.round(meal[key] * 100) / 100;
    }
  }

  const targets = activePlan ? calculateTargets(activePlan) : null;
  const remaining = targets
    ? calculateRemaining(consumed, targets)
    : null;

  return {
    date,
    consumed,
    targets,
    remaining,

    progress: targets
      ? {
          caloriesPercentage: calculatePercentage(consumed.calories, targets.calories),
          proteinPercentage: calculatePercentage(consumed.proteinGrams, targets.proteinGrams),
          carbohydratePercentage: calculatePercentage(consumed.carbohydrateGrams, targets.carbohydrateGrams),
          fatPercentage: calculatePercentage(consumed.fatGrams, targets.fatGrams),
        }
      : {
          caloriesPercentage: null,
          proteinPercentage: null,
          carbohydratePercentage: null,
          fatPercentage: null,
        },

    mealBreakdown,
    entriesCount: entries.length,
  };
};
