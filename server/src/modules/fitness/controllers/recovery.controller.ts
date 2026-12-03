
import { Request, Response, NextFunction } from "express";
import { getMuscleRecovery } from "../services/recovery.service";
import { AppError } from "../../../utils/AppError";

export const getMuscleRecoveryHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = res.locals.userId as string | undefined;

    if (!userId) {
      throw new AppError("Unauthorized", 401);
    }

    const recovery = await getMuscleRecovery(userId);

    res.status(200).json({
      success: true,
      message: "Muscle recovery fetched successfully",
      data: recovery,
    });
  } catch (error) {
    next(error);
  }
};
