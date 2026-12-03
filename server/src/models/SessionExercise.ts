
import { Model, DataTypes, Optional } from "sequelize";
import { sequelize } from "../config/database";
import type { MuscleGroup } from "./Exercise";

interface SessionExerciseAttributes {
  id: string;
  sessionId: string;
  exerciseId: string | null;
  name: string;
  muscleGroup: MuscleGroup;
  plannedSets: number;
  plannedReps: number;
  restSeconds: number;
  dayNumber: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

interface SessionExerciseCreationAttributes
  extends Optional<
    SessionExerciseAttributes,
    | "id" | "exerciseId" | "muscleGroup" | "restSeconds"
    | "dayNumber" | "sortOrder" | "createdAt" | "updatedAt"
  > {}

export class SessionExercise extends Model<
  SessionExerciseAttributes,
  SessionExerciseCreationAttributes
> implements SessionExerciseAttributes {
  declare id: string;
  declare sessionId: string;
  declare exerciseId: string | null;
  declare name: string;
  declare muscleGroup: MuscleGroup;
  declare plannedSets: number;
  declare plannedReps: number;
  declare restSeconds: number;
  declare dayNumber: number;
  declare sortOrder: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
    declare sets: never[];
}

SessionExercise.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sessionId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "session_id",
    },
    exerciseId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "exercise_id",
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    muscleGroup: {
      type: DataTypes.ENUM(
        "chest", "back", "shoulders", "biceps",
        "triceps", "legs", "core", "full_body"
      ),
      allowNull: false,
      defaultValue: "full_body",
      field: "muscle_group",
    },
    plannedSets: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "planned_sets",
    },
    plannedReps: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "planned_reps",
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
      field: "sort_order",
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
    tableName: "session_exercises",
    modelName: "SessionExercise",
    timestamps: true,
    underscored: true,
  }
);
