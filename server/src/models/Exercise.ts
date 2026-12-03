
import {
  Model,
  DataTypes,
  Optional,
} from "sequelize";

import { sequelize } from "../config/database";

export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "legs"
  | "core"
  | "full_body";

export interface ExerciseAttributes {
  id: string;
  workoutPlanId: string;
  name: string;
  description: string | null;
  muscleGroup: MuscleGroup;
  sets: number;
  reps: number;
  restSeconds: number;
  dayNumber: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExerciseCreationAttributes
  extends Optional<
    ExerciseAttributes,
    | "id"
    | "description"
    | "muscleGroup"
    | "sets"
    | "reps"
    | "restSeconds"
    | "dayNumber"
    | "sortOrder"
    | "createdAt"
    | "updatedAt"
  > {}

class Exercise
  extends Model<ExerciseAttributes, ExerciseCreationAttributes>
  implements ExerciseAttributes
{
  declare id: string;
  declare workoutPlanId: string;
  declare name: string;
  declare description: string | null;
  declare muscleGroup: MuscleGroup;
  declare sets: number;
  declare reps: number;
  declare restSeconds: number;
  declare dayNumber: number;
  declare sortOrder: number;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Exercise.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    workoutPlanId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "workout_plan_id",
      references: {
        model: "workout_plans",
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

    muscleGroup: {
      type: DataTypes.ENUM(
        "chest",
        "back",
        "shoulders",
        "biceps",
        "triceps",
        "legs",
        "core",
        "full_body"
      ),
      allowNull: false,
      defaultValue: "full_body",
      field: "muscle_group",
    },

    sets: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 3,
    },

    reps: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 12,
    },

    restSeconds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
      field: "rest_seconds",
    },

    dayNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: "day_number",
    },

    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: "order",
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
    tableName: "exercises",
    modelName: "Exercise",
    timestamps: true,
    underscored: true,
  }
);

export default Exercise;
