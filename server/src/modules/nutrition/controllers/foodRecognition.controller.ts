
import { Request, Response, NextFunction } from "express";
import { AppError } from "../../../utils/AppError";
import { recognizeFood } from "../services/foodRecognition.service";


export const recognizeFoodController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      throw new AppError("Please upload a food image", 400);
    }

    const result = await recognizeFood(
      req.file.buffer,
      req.file.mimetype
    );

    res.status(200).json({
      success: true,
      message: "Food image analyzed successfully",
      data: {
        recognition: result,
      },
    });

  } catch (error) {
    return next(error);
  }
};
