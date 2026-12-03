
import {
  Model,
  DataTypes,
  Optional,
} from "sequelize";

import { sequelize } from "../config/database";

export type NutritionGoalType =
  | "weight_loss"
  | "muscle_gain"
  | "maintain_weight";

export type DietaryPreference =
  | "vegetarian"
  | "eggetarian"
  | "vegan"
  | "non_vegetarian";

export interface NutritionTargets {
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

export interface NutritionMeal {
  name: string;
  mealType: "breakfast" | "lunch" | "snack" | "dinner";
  ingredients: string[];
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

export interface NutritionTotals {
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

interface NutritionPlanAttributes {
  id: string;
  userId: string;
  name: string;
  goalType: NutritionGoalType;
  dietaryPreference: DietaryPreference;
  age: number;
  sex: "male" | "female";
  weightKg: number;
  heightCm: number;
  activityLevel:
    | "sedentary"
    | "lightly_active"
    | "moderately_active"
    | "very_active"
    | "extra_active";
  targetCalories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
  mealsPerDay: number;
  meals: NutritionMeal[];
  estimatedTotals: NutritionTotals;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface NutritionPlanCreationAttributes
  extends Optional<
    NutritionPlanAttributes,
    | "id"
    | "isActive"
    | "createdAt"
    | "updatedAt"
  > {}

export class NutritionPlan
  extends Model<
    NutritionPlanAttributes,
    NutritionPlanCreationAttributes
  >
  implements NutritionPlanAttributes
{
  declare id: string;
  declare userId: string;
  declare name: string;
  declare goalType: NutritionGoalType;
  declare dietaryPreference: DietaryPreference;
  declare age: number;
  declare sex: "male" | "female";
  declare weightKg: number;
  declare heightCm: number;
  declare activityLevel:
    | "sedentary"
    | "lightly_active"
    | "moderately_active"
    | "very_active"
    | "extra_active";
  declare targetCalories: number;
  declare proteinGrams: number;
  declare carbohydrateGrams: number;
  declare fatGrams: number;
  declare mealsPerDay: number;
  declare meals: NutritionMeal[];
  declare estimatedTotals: NutritionTotals;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

NutritionPlan.init(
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

    goalType: {
      type: DataTypes.ENUM(
        "weight_loss",
        "muscle_gain",
        "maintain_weight"
      ),
      allowNull: false,
      field: "goal_type",
    },

    dietaryPreference: {
      type: DataTypes.ENUM(
        "vegetarian",
        "eggetarian",
        "vegan",
        "non_vegetarian"
      ),
      allowNull: false,
      field: "dietary_preference",
    },

    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    sex: {
      type: DataTypes.ENUM("male", "female"),
      allowNull: false,
    },

    weightKg: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      field: "weight_kg",
    },

    heightCm: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      field: "height_cm",
    },

    activityLevel: {
      type: DataTypes.ENUM(
        "sedentary",
        "lightly_active",
        "moderately_active",
        "very_active",
        "extra_active"
      ),
      allowNull: false,
      field: "activity_level",
    },

    targetCalories: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "target_calories",
    },

    proteinGrams: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "protein_grams",
    },

    carbohydrateGrams: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "carbohydrate_grams",
    },

    fatGrams: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "fat_grams",
    },

    mealsPerDay: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "meals_per_day",
    },

    meals: {
      type: DataTypes.JSON,
      allowNull: false,
    },

    estimatedTotals: {
      type: DataTypes.JSON,
      allowNull: false,
      field: "estimated_totals",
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
    tableName: "nutrition_plans",
    modelName: "NutritionPlan",
    timestamps: true,
    underscored: true,
  }
);
