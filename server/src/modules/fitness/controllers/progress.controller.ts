
import { Request, Response, NextFunction } from "express";

import { getProgressSummary } from "../services/progress.service";

export const getProgressSummaryHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    const summary = await getProgressSummary(userId);

    res.status(200).json({
      success: true,
      message: "Progress summary fetched successfully",
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};
