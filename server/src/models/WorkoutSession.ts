
import { Model, DataTypes, Optional } from "sequelize";
import { sequelize } from "../config/database";

export type WorkoutSessionStatus =
  | "in_progress"
  | "completed"
  | "cancelled";

interface WorkoutSessionAttributes {
  id: string;
  userId: string;
  workoutPlanId: string;
  status: WorkoutSessionStatus;
  startedAt: Date;
  completedAt: Date | null;
  durationSeconds: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface WorkoutSessionCreationAttributes
  extends Optional<
    WorkoutSessionAttributes,
    | "id" | "status" | "startedAt" | "completedAt"
    | "durationSeconds" | "notes" | "createdAt" | "updatedAt"
  > {}

export class WorkoutSession extends Model<
  WorkoutSessionAttributes,
  WorkoutSessionCreationAttributes
> implements WorkoutSessionAttributes {
  declare id: string;
  declare userId: string;
  declare workoutPlanId: string;
  declare status: WorkoutSessionStatus;
  declare startedAt: Date;
  declare completedAt: Date | null;
  declare durationSeconds: number | null;
  declare notes: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
   declare exercises?: import("./SessionExercise").SessionExercise[];
}

WorkoutSession.init(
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
    },
    workoutPlanId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "workout_plan_id",
    },
    status: {
      type: DataTypes.ENUM("in_progress", "completed", "cancelled"),
      allowNull: false,
      defaultValue: "in_progress",
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "started_at",
      defaultValue: DataTypes.NOW,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "completed_at",
    },
    durationSeconds: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "duration_seconds",
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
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
    tableName: "workout_sessions",
    modelName: "WorkoutSession",
    timestamps: true,
    underscored: true,
  }
);
