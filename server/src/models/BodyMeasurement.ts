
import {
  Model,
  DataTypes,
  Optional
} from "sequelize";

import { sequelize } from "../config/database";

interface BodyMeasurementAttributes {
  id: string;
  userId: string;
  weightKg: number;
  waistCm: number | null;
  chestCm: number | null;
  hipCm: number | null;
  bodyFatPercentage: number | null;
  recordedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface BodyMeasurementCreationAttributes
  extends Optional<
    BodyMeasurementAttributes,
    "id" | "waistCm" | "chestCm" |
    "hipCm" | "bodyFatPercentage"
  > {}

export class BodyMeasurement
  extends Model<
    BodyMeasurementAttributes,
    BodyMeasurementCreationAttributes
  >
  implements BodyMeasurementAttributes {

  declare id: string;
  declare userId: string;

  declare weightKg: number;
  declare waistCm: number | null;
  declare chestCm: number | null;
  declare hipCm: number | null;
  declare bodyFatPercentage: number | null;

  declare recordedAt: Date;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

BodyMeasurement.init(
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

    weightKg: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false
    },

    waistCm: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },

    chestCm: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },

    hipCm: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },

    bodyFatPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },

    recordedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: "body_measurements",
    modelName: "BodyMeasurement",
    timestamps: true,
    indexes: [
      {
        fields: ["user_id", "recorded_at"]
      }
    ]
  }
);
