import { Request, Response } from "express";
import { registerSchema } from "../validators/register.schema";
import { registerUser } from "../services/auth.service";
import { loginSchema } from "../validators/login.schema";
import { loginUser } from "../services/auth.service";
import {
  REFRESH_COOKIE_NAME,
  refreshCookieOptions,
} from "../auth.constants";
import { rotateRefreshToken } from "../services/session.service";
import { AppError } from "../../../utils/AppError";
import { revokeRefreshToken } from "../services/session.service";

export const register = async (req: Request, res: Response) => {
  const validatedData = registerSchema.parse(req.body);

  const user = await registerUser(validatedData);

  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};
export const login = async (req: Request, res: Response) => {
  const validatedData = loginSchema.parse(req.body);

  const result = await loginUser(validatedData);

  res.cookie(
    REFRESH_COOKIE_NAME,
    result.refreshToken,
    refreshCookieOptions
  );

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
};


export const refresh = async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  if (!refreshToken) {
    throw new AppError("Refresh token missing", 401);
  }

  const result = await rotateRefreshToken(refreshToken);

  res.cookie(
    REFRESH_COOKIE_NAME,
    result.refreshToken,
    refreshCookieOptions
  );

  return res.status(200).json({
    success: true,
    message: "Token refreshed successfully",
    data: {
      accessToken: result.accessToken,
    },
  });
};
export const logout = async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }

  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};