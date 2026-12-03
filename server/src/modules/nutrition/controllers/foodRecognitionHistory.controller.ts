
import { Request, Response, NextFunction } from "express";
import { AppError } from "../../../utils/AppError";

import {
  saveFoodRecognitionHistory,
  getFoodRecognitionHistory,
  getFoodRecognitionHistoryById,
  deleteFoodRecognitionHistory,
  bulkDeleteFoodRecognitionHistory,
} from "../services/foodRecognitionHistory.service";

import {
  saveFoodRecognitionHistorySchema,
  getFoodRecognitionHistoryQuerySchema,
  bulkDeleteFoodRecognitionHistorySchema,
} from "../validators/foodRecognitionHistory.schema";

const getUserId = (res: Response): string => {
  const userId = res.locals.userId;

  if (!userId) {
    throw new AppError("Authentication required", 401);
  }

  return userId;
};

// Save food recognition result
export const saveFoodRecognitionHistoryController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(res);

    const parsed = saveFoodRecognitionHistorySchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const history = await saveFoodRecognitionHistory(
      userId,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: "Food recognition history saved successfully",
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};

// Get paginated history with filters
export const getFoodRecognitionHistoryController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(res);

    const parsed = getFoodRecognitionHistoryQuerySchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const { page, limit, search, startDate, endDate } = parsed.data;

    const result = await getFoodRecognitionHistory(
      userId,
      page,
      limit,
      { search, startDate, endDate }
    );

    res.status(200).json({
      success: true,
      message: "Food recognition history fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get history ID from route params
const getHistoryId = (req: Request): string => {
  const historyId = req.params.historyId;

  if (typeof historyId !== "string" || !historyId.trim()) {
    throw new AppError("Valid history ID is required", 400);
  }

  return historyId;
};

// Get history by ID
export const getFoodRecognitionHistoryByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(res);

    const history = await getFoodRecognitionHistoryById(
      userId,
      getHistoryId(req)
    );

    res.status(200).json({
      success: true,
      message: "Food recognition details fetched successfully",
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};

// Delete single history
export const deleteFoodRecognitionHistoryController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(res);

    await deleteFoodRecognitionHistory(
      userId,
      getHistoryId(req)
    );

    res.status(200).json({
      success: true,
      message: "Food recognition history deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Bulk delete history
export const bulkDeleteFoodRecognitionHistoryController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(res);

    const parsed = bulkDeleteFoodRecognitionHistorySchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const result = await bulkDeleteFoodRecognitionHistory(
      userId,
      parsed.data.historyIds
    );

    res.status(200).json({
      success: true,
      message: "Food recognition history bulk deletion completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
