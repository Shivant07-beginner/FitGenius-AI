
import {
  Model,
  DataTypes,
  Optional,
} from "sequelize";

import { sequelize } from "../config/database";

export type NutritionMealType =
  | "breakfast"
  | "lunch"
  | "snack"
  | "dinner";

interface NutritionEntryAttributes {
  id: string;
  userId: string;
  entryDate: string;
  mealType: NutritionMealType;
  foodName: string;
  quantity: number;
  unit: string;
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface NutritionEntryCreationAttributes
  extends Optional<
    NutritionEntryAttributes,
    "id" | "notes" | "createdAt" | "updatedAt"
  > {}

export class NutritionEntry
  extends Model<
    NutritionEntryAttributes,
    NutritionEntryCreationAttributes
  >
  implements NutritionEntryAttributes
{
  declare id: string;
  declare userId: string;
  declare entryDate: string;
  declare mealType: NutritionMealType;
  declare foodName: string;
  declare quantity: number;
  declare unit: string;
  declare calories: number;
  declare proteinGrams: number;
  declare carbohydrateGrams: number;
  declare fatGrams: number;
  declare notes: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

NutritionEntry.init(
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

    entryDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "entry_date",
    },

    mealType: {
      type: DataTypes.ENUM(
        "breakfast",
        "lunch",
        "snack",
        "dinner"
      ),
      allowNull: false,
      field: "meal_type",
    },

    foodName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "food_name",
    },

    quantity: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
    },

    unit: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },

    calories: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    proteinGrams: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      field: "protein_grams",
      validate: {
        min: 0,
      },
    },

    carbohydrateGrams: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      field: "carbohydrate_grams",
      validate: {
        min: 0,
      },
    },

    fatGrams: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      field: "fat_grams",
      validate: {
        min: 0,
      },
    },

    notes: {
      type: DataTypes.STRING(500),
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
    tableName: "nutrition_entries",
    modelName: "NutritionEntry",
    timestamps: true,
    underscored: true,
  }
);
