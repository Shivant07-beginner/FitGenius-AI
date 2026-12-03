
import { Request, Response, NextFunction } from "express";
import { getFitnessDashboard } from "../services/dashboard.service";

export const getFitnessDashboardHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    const dashboard = await getFitnessDashboard(userId);

    res.status(200).json({
      success: true,
      message: "Fitness dashboard fetched successfully",
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};
