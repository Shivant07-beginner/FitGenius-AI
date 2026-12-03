import { Request, Response, NextFunction } from "express";
import { getWorkoutAnalytics } from "../services/analytics.service";

export const getWorkoutAnalyticsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    const analytics = await getWorkoutAnalytics(userId);

    res.status(200).json({
      success: true,
      message: "Workout analytics fetched successfully",
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};