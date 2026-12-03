import bcrypt from "bcryptjs";
import { User } from "../../../models";
import { RegisterInput } from "../validators/register.schema";
import { RefreshToken } from "../../../models";
import { AppError } from "../../../utils/AppError";
import { generateAccessToken, generateRefreshToken, hashRefreshToken,getRefreshTokenExpiry } from "./token.service";
import { LoginInput } from "../validators/login.schema";

export const registerUser = async (input: RegisterInput) => {
  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
};


export const loginUser = async (input: LoginInput) => {
  const user = await User.findOne({
    where: {
      email: input.email,
    },
  });

  // Never reveal whether the email exists.
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  // Generate tokens
  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  // Store only the SHA-256 hash in MySQL
  await RefreshToken.create({
    userId: user.id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: getRefreshTokenExpiry(refreshToken),
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    accessToken,
    refreshToken,
  };
};

