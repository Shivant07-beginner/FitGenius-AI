import { User } from "../../../models";
import { AppError } from "../../../utils/AppError";

export const getUserProfile = async (userId: string) => {
  const user = await User.findByPk(userId, {
    attributes: [
      "id",
      "name",
      "email",
      "dateOfBirth",
      "gender",
      "heightCm",
      "activityLevel",
      "createdAt",
      "updatedAt",
    ],
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};