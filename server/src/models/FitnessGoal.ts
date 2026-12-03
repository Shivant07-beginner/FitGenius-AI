
import {
  Model,
  DataTypes,
  Optional
} from "sequelize";

import { sequelize } from "../config/database";


interface FitnessGoalAttributes {
  id: string;
  userId: string;
  goalType: string;
  targetWeightKg: number | null;
  targetDate: string | null;
  description: string | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Inside the FitnessGoal class:



interface FitnessGoalCreationAttributes
  extends Optional<
    FitnessGoalAttributes,
    "id" | "targetWeightKg" | "targetDate" |
    "description" | "isActive"
  > {}

export class FitnessGoal
  extends Model<
    FitnessGoalAttributes,
    FitnessGoalCreationAttributes
  >
  implements FitnessGoalAttributes {

  declare id: string;
  declare userId: string;
  declare goalType: string;

  declare targetWeightKg: number | null;
 declare targetDate: string | null;
  declare description: string | null;
  declare isActive: boolean;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

FitnessGoal.init(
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

    goalType: {
      type: DataTypes.STRING(50),
      allowNull: false
    },

    targetWeightKg: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },

    targetDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  },
  {
    sequelize,
    tableName: "fitness_goals",
    modelName: "FitnessGoal",
    timestamps: true,
    indexes: [
      {
        fields: ["user_id"]
      },
      {
        fields: ["user_id", "is_active"]
      }
    ]
  }
);
