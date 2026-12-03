import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../services/token.service";
import { AppError } from "../../../utils/AppError";

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Access token required", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const userId = verifyAccessToken(token);

    res.locals.userId = userId;

    next();
  } catch {
    return next(new AppError("Invalid or expired access token", 401));
  }
};