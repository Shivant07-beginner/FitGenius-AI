
import {
  Model,
  DataTypes,
  Optional,
} from "sequelize";

import { sequelize } from "../config/database";

export type WorkoutGoalType =
  | "weight_loss"
  | "muscle_gain"
  | "maintain_weight"
  | "improve_fitness";

export type WorkoutDifficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

interface WorkoutPlanAttributes {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  goalType: WorkoutGoalType;
  difficulty: WorkoutDifficulty;
  durationWeeks: number;
  daysPerWeek: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface WorkoutPlanCreationAttributes
  extends Optional<
    WorkoutPlanAttributes,
    | "id"
    | "description"
    | "goalType"
    | "difficulty"
    | "durationWeeks"
    | "daysPerWeek"
    | "isActive"
    | "createdAt"
    | "updatedAt"
  > {}

export class WorkoutPlan
  extends Model<
    WorkoutPlanAttributes,
    WorkoutPlanCreationAttributes
  >
  implements WorkoutPlanAttributes
{
  declare id: string;
  declare userId: string;
  declare name: string;
  declare description: string | null;
  declare goalType: WorkoutGoalType;
  declare difficulty: WorkoutDifficulty;
  declare durationWeeks: number;
  declare daysPerWeek: number;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

WorkoutPlan.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "user_id",
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    goalType: {
      type: DataTypes.ENUM(
        "weight_loss",
        "muscle_gain",
        "maintain_weight",
        "improve_fitness"
      ),
      allowNull: false,
      field: "goal_type",
      defaultValue: "improve_fitness",
    },
    difficulty: {
      type: DataTypes.ENUM(
        "beginner",
        "intermediate",
        "advanced"
      ),
      allowNull: false,
      defaultValue: "beginner",
    },
    durationWeeks: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "duration_weeks",
      defaultValue: 4,
    },
    daysPerWeek: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "days_per_week",
      defaultValue: 3,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      field: "is_active",
      defaultValue: true,
    },
        createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "created_at",
    },

    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "updated_at",
    },
  },
  {
    sequelize,
    tableName: "workout_plans",
    modelName: "WorkoutPlan",
    timestamps: true,
    underscored: true,
  }
);
