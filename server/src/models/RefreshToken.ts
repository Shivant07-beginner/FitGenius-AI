
import {
  Model,
  DataTypes,
  Optional
} from "sequelize";

import { sequelize } from "../config/database";

interface RefreshTokenAttributes {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface RefreshTokenCreationAttributes
  extends Optional<
    RefreshTokenAttributes,
    "id" | "revokedAt"
  > {}

export class RefreshToken
  extends Model<
    RefreshTokenAttributes,
    RefreshTokenCreationAttributes
  >
  implements RefreshTokenAttributes {

  declare id: string;
  declare userId: string;
  declare tokenHash: string;
  declare expiresAt: Date;
  declare revokedAt: Date | null;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

RefreshToken.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id"
      },
      onDelete: "CASCADE"
    },

    tokenHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true
    },

    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false
    },

    revokedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null
    }
  },
  {
    sequelize,
    tableName: "refresh_tokens",
    modelName: "RefreshToken",
    timestamps: true,
    indexes: [
      {
        fields: ["user_id"]
      },
      {
        fields: ["expires_at"]
      }
    ]
  }
);
