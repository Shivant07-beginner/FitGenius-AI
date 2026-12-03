import { Transaction } from "sequelize";
import { sequelize } from "../../../config/database";
import { RefreshToken } from "../../../models";
import { AppError } from "../../../utils/AppError";

import {
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
} from "./token.service";

export const rotateRefreshToken = async (rawToken: string) => {
  let newAccessToken = "";
  let newRefreshToken = "";

  await sequelize.transaction(async (transaction: Transaction) => {
    let payload;

    try {
      payload = verifyRefreshToken(rawToken);
    } catch {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const oldTokenHash = hashRefreshToken(rawToken);

    const storedToken = await RefreshToken.findOne({
      where: {
        userId: payload.userId,
        tokenHash: oldTokenHash,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!storedToken) {
      throw new AppError("Invalid refresh token", 401);
    }

    if (storedToken.revokedAt) {
      throw new AppError("Refresh token already used", 401);
    }

    if (storedToken.expiresAt <= new Date()) {
      throw new AppError("Refresh token expired", 401);
    }

    // Revoke old token
    await storedToken.update(
      {
        revokedAt: new Date(),
      },
      { transaction }
    );

    // Generate new tokens
    newAccessToken = generateAccessToken(payload.userId);
    newRefreshToken = generateRefreshToken(payload.userId);

    // Store new refresh token hash
    await RefreshToken.create(
      {
        userId: payload.userId,
        tokenHash: hashRefreshToken(newRefreshToken),
        expiresAt: getRefreshTokenExpiry(newRefreshToken),
      },
      { transaction }
    );
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};
export const revokeRefreshToken = async (rawToken: string) => {
  const tokenHash = hashRefreshToken(rawToken);

  const storedToken = await RefreshToken.findOne({
    where: {
      tokenHash,
    },
  });

  if (!storedToken || storedToken.revokedAt) {
    return;
  }

  await storedToken.update({
    revokedAt: new Date(),
  });
};