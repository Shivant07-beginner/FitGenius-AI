
import { FoodRecognitionHistory } from "../../../models";
import { AppError } from "../../../utils/AppError";
import { RecognizedFoodItem } from "../../../models/FoodRecognitionHistory";
import { sequelize } from "../../../config/database";
import { Op, WhereOptions, literal } from "sequelize";

interface SaveFoodRecognitionInput {
  imageUrl?: string | null;
  recognizedFoods: RecognizedFoodItem[];
  totalCalories: number;
  totalProteinGrams: number;
  totalCarbohydrateGrams: number;
  totalFatGrams: number;
  confidence: number;
  notes?: string | null;
}

interface FoodRecognitionFilters {
  search?: string;
  startDate?: string;
  endDate?: string;
}

// Save recognition history
export const saveFoodRecognitionHistory = async (
  userId: string,
  input: SaveFoodRecognitionInput
) => {
  if (!userId) {
    throw new AppError("User authentication required", 401);
  }

  if (!input.recognizedFoods.length) {
    throw new AppError("No recognized foods to save", 400);
  }

  return FoodRecognitionHistory.create({
    userId,
    imageUrl: input.imageUrl ?? null,
    recognizedFoods: input.recognizedFoods,
    totalCalories: input.totalCalories,
    totalProteinGrams: input.totalProteinGrams,
    totalCarbohydrateGrams: input.totalCarbohydrateGrams,
    totalFatGrams: input.totalFatGrams,
    confidence: input.confidence,
    notes: input.notes ?? null,
  });
};

// Get paginated history with filters
export const getFoodRecognitionHistory = async (
  userId: string,
  page = 1,
  limit = 10,
  filters?: FoodRecognitionFilters
) => {
  if (!userId) {
    throw new AppError("User authentication required", 401);
  }

  const safePage = Math.max(1, Math.floor(page));
  const safeLimit = Math.min(50, Math.max(1, Math.floor(limit)));
  const offset = (safePage - 1) * safeLimit;

  const whereConditions: WhereOptions = {
    userId,

    ...(filters?.startDate || filters?.endDate
      ? {
          createdAt: {
            ...(filters.startDate && {
              [Op.gte]: new Date(
                `${filters.startDate}T00:00:00.000Z`
              ),
            }),
            ...(filters.endDate && {
              [Op.lte]: new Date(
                `${filters.endDate}T23:59:59.999Z`
              ),
            }),
          },
        }
      : {}),

    ...(filters?.search
      ? {
          [Op.and]: [
            literal(
              `JSON_SEARCH(
                \`recognized_foods\`,
                'one',
                ${sequelize.escape(`%${filters.search}%`)},
                NULL,
                '$[*].foodName'
              ) IS NOT NULL`
            ),
          ],
        }
      : {}),
  };

  let rows: FoodRecognitionHistory[];
  let count: number;

  try {
    const result = await FoodRecognitionHistory.findAndCountAll({
      where: whereConditions,
      order: [["createdAt", "DESC"]],
      limit: safeLimit,
      offset,
    });

    rows = result.rows;
    count = result.count;
  } catch (error) {
    console.error("FOOD HISTORY DATABASE ERROR:", error);
    throw error;
  }

  return {
    history: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalRecords: count,
      totalPages: Math.ceil(count / safeLimit),
    },
  };
};

// Get history by ID
export const getFoodRecognitionHistoryById = async (
  userId: string,
  historyId: string
) => {
  const history = await FoodRecognitionHistory.findOne({
    where: {
      id: historyId,
      userId,
    },
  });

  if (!history) {
    throw new AppError("Food recognition history not found", 404);
  }

  return history;
};

// Delete single history
export const deleteFoodRecognitionHistory = async (
  userId: string,
  historyId: string
) => {
  const history = await getFoodRecognitionHistoryById(
    userId,
    historyId
  );

  await history.destroy();

  return { deleted: true };
};

// Bulk delete history
export const bulkDeleteFoodRecognitionHistory = async (
  userId: string,
  historyIds: string[]
) => {
  if (!userId) {
    throw new AppError("User authentication required", 401);
  }

  if (!historyIds.length) {
    throw new AppError("No history IDs provided", 400);
  }

  const deletedCount = await FoodRecognitionHistory.destroy({
    where: {
      userId,
      id: {
        [Op.in]: historyIds,
      },
    },
  });

  return {
    requestedCount: historyIds.length,
    deletedCount,
    notFoundCount: historyIds.length - deletedCount,
  };
};
