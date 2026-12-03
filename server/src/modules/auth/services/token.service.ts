
import jwt, { SignOptions } from "jsonwebtoken";
import { createHash, randomUUID } from "crypto";

import { env } from "../../../config/env";

// Generate short-lived access token
export const generateAccessToken = (userId: string): string => {
  return jwt.sign(
    {
      sub: userId,
      type: "access",
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );
};

// Generate refresh token
export const generateRefreshToken = (userId: string): string => {
  return jwt.sign(
    {
      sub: userId,
      type: "refresh",
    },
    env.JWT_REFRESH_SECRET,
    {
      jwtid: randomUUID(),
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );
};

// Hash refresh token before storing it in MySQL
export const hashRefreshToken = (token: string): string => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};

// Extract refresh token expiration date
export const getRefreshTokenExpiry = (token: string): Date => {
  const decoded = jwt.decode(token);

  if (
    !decoded ||
    typeof decoded === "string" ||
    typeof decoded.exp !== "number"
  ) {
    throw new Error("Invalid refresh token expiration");
  }

  return new Date(decoded.exp * 1000);
};

export const verifyRefreshToken = (token: string) => {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);

  if (
    typeof decoded === "string" ||
    decoded.type !== "refresh" ||
    typeof decoded.sub !== "string" ||
    typeof decoded.jti !== "string"
  ) {
    throw new Error("Invalid refresh token");
  }

  return {
    userId: decoded.sub,
    tokenId: decoded.jti,
  };
};
export const verifyAccessToken = (token: string): string => {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

  if (
    typeof decoded === "string" ||
    decoded.type !== "access" ||
    typeof decoded.sub !== "string"
  ) {
    throw new Error("Invalid access token");
  }

  return decoded.sub;
};