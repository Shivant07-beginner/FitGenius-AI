
import { Model, DataTypes, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface SetLogAttributes {
  id: string;
  sessionExerciseId: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  isCompleted: boolean;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface SetLogCreationAttributes
  extends Optional<
    SetLogAttributes,
    | "id" | "weightKg" | "isCompleted" | "completedAt"
    | "createdAt" | "updatedAt"
  > {}

export class SetLog extends Model<
  SetLogAttributes,
  SetLogCreationAttributes
> implements SetLogAttributes {
  declare id: string;
  declare sessionExerciseId: string;
  declare setNumber: number;
  declare weightKg: number;
  declare reps: number;
  declare isCompleted: boolean;
  declare completedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

SetLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sessionExerciseId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "session_exercise_id",
    },
    setNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "set_number",
    },
    weightKg: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
      field: "weight_kg",
    },
    reps: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_completed",
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "completed_at",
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
    tableName: "set_logs",
    modelName: "SetLog",
    timestamps: true,
    underscored: true,
  }
);
