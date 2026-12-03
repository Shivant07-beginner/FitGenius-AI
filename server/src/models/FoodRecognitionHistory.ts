
import {
  Model,
  DataTypes,
  Optional,
} from "sequelize";

import { sequelize } from "../config/database";

export interface RecognizedFoodItem {
  foodName: string;
  estimatedQuantity: number;
  unit: string;
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

interface FoodRecognitionHistoryAttributes {
  id: string;
  userId: string;
  imageUrl: string | null;
  recognizedFoods: RecognizedFoodItem[];
  totalCalories: number;
  totalProteinGrams: number;
  totalCarbohydrateGrams: number;
  totalFatGrams: number;
  confidence: number;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface FoodRecognitionHistoryCreationAttributes
  extends Optional<
    FoodRecognitionHistoryAttributes,
    "id" | "imageUrl" | "notes" | "createdAt" | "updatedAt"
  > {}

export class FoodRecognitionHistory
  extends Model<
    FoodRecognitionHistoryAttributes,
    FoodRecognitionHistoryCreationAttributes
  >
  implements FoodRecognitionHistoryAttributes
{
  declare id: string;
  declare userId: string;
  declare imageUrl: string | null;
  declare recognizedFoods: RecognizedFoodItem[];
  declare totalCalories: number;
  declare totalProteinGrams: number;
  declare totalCarbohydrateGrams: number;
  declare totalFatGrams: number;
  declare confidence: number;
  declare notes: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

FoodRecognitionHistory.init(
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
    imageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "image_url",
    },
    recognizedFoods: {
      type: DataTypes.JSON,
      allowNull: false,
      field: "recognized_foods",
    },
    totalCalories: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "total_calories",
    },
    totalProteinGrams: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "total_protein_grams",
    },
    totalCarbohydrateGrams: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "total_carbohydrate_grams",
    },
    totalFatGrams: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "total_fat_grams",
    },
    confidence: {
      type: DataTypes.DECIMAL(4, 3),
      allowNull: false,
    },
    notes: {
      type: DataTypes.STRING(1000),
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
    tableName: "food_recognition_history",
    modelName: "FoodRecognitionHistory",
    timestamps: true,
    underscored: true,
  }
);
