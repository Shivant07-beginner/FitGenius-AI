
import {
  Model,
  DataTypes,
  Optional
} from "sequelize";

import { sequelize } from "../config/database";

export interface UserAttributes {
  id: string;
  name: string;
  email: string;
  password: string;
  dateOfBirth: Date | null;
  gender: string | null;
  heightCm: number | null;
  activityLevel: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserCreationAttributes
  extends Optional<
    UserAttributes,
    | "id"
    | "dateOfBirth"
    | "gender"
    | "heightCm"
    | "activityLevel"
  > {}

export class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes {

  declare id: string;
  declare name: string;
  declare email: string;
  declare password: string;

  declare dateOfBirth: Date | null;
  declare gender: string | null;
  declare heightCm: number | null;
  declare activityLevel: string | null;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },

    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },

    password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },

    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },

    gender: {
      type: DataTypes.STRING(20),
      allowNull: true
    },

    heightCm: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },

    activityLevel: {
      type: DataTypes.STRING(30),
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: "users",
    modelName: "User",
    timestamps: true
  }
);
