
import { Request, Response, NextFunction } from "express";

import { AppError } from "../../../utils/AppError";

import {
  createNutritionEntrySchema,
  updateNutritionEntrySchema,
  nutritionDateQuerySchema,
  nutritionEntryIdSchema,
} from "../validators/nutritionEntry.schema";

import {
  createNutritionEntry,
  getNutritionEntriesByDate,
  updateNutritionEntry,
  deleteNutritionEntry,
  getDailyNutritionSummary,
} from "../services/nutritionTracking.service";

const getAuthenticatedUserId = (res: Response): string => {
  const userId = res.locals.userId;

  if (typeof userId !== "string" || !userId) {
    throw new AppError("Authentication required.", 401);
  }

  return userId;
};

// Create food entry
export const addNutritionEntry = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);

    const parsed = createNutritionEntrySchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const entry = await createNutritionEntry(userId, parsed.data);

    res.status(201).json({
      success: true,
      message: "Food entry added successfully.",
      data: { entry },
    });
  } catch (error) {
    next(error);
  }
};

// Get food entries by date
export const getNutritionEntries = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);

    const parsed = nutritionDateQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const date =
      parsed.data.date ?? new Date().toISOString().slice(0, 10);

    const entries = await getNutritionEntriesByDate(userId, date);

    res.status(200).json({
      success: true,
      message: "Food entries fetched successfully.",
      results: entries.length,
      data: { entries },
    });
  } catch (error) {
    next(error);
  }
};

// Get daily nutrition summary
export const getNutritionSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);

    const parsed = nutritionDateQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const date =
      parsed.data.date ?? new Date().toISOString().slice(0, 10);

    const summary = await getDailyNutritionSummary(userId, date);

    res.status(200).json({
      success: true,
      message: "Daily nutrition summary fetched successfully.",
      data: { summary },
    });
  } catch (error) {
    next(error);
  }
};

// Update food entry
export const editNutritionEntry = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);

    const params = nutritionEntryIdSchema.safeParse(req.params);

    if (!params.success) {
      throw new AppError(
        params.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const parsed = updateNutritionEntrySchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    if (Object.keys(parsed.data).length === 0) {
      throw new AppError("At least one field is required to update.", 400);
    }

    const entry = await updateNutritionEntry(
      userId,
      params.data.entryId,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: "Food entry updated successfully.",
      data: { entry },
    });
  } catch (error) {
    next(error);
  }
};

// Delete food entry
export const removeNutritionEntry = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getAuthenticatedUserId(res);

    const params = nutritionEntryIdSchema.safeParse(req.params);

    if (!params.success) {
      throw new AppError(
        params.error.issues.map((issue) => issue.message).join(", "),
        400
      );
    }

    const result = await deleteNutritionEntry(
      userId,
      params.data.entryId
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: { id: result.id },
    });
  } catch (error) {
    next(error);
  }
};
