import { Request, Response } from "express";
import { getUserProfile } from "../services/user.service";

export const getMyProfile = async (req: Request, res: Response) => {
  const userId = res.locals.userId as string;

  const user = await getUserProfile(userId);

  return res.status(200).json({
    success: true,
    message: "User profile fetched successfully",
    data: {
      user,
    },
  });
};