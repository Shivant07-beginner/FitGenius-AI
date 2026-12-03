
import { NutritionRecommendationInput } from "../validators/nutrition.schema";
import { calculateNutritionRequirements } from "./nutrition.service";
import { AppError } from "../../../utils/AppError";

type DietaryType =
  | "vegan"
  | "vegetarian"
  | "eggetarian"
  | "non_vegetarian";

type MealType =
  | "breakfast"
  | "lunch"
  | "snack"
  | "dinner";

interface MealTemplate {
  name: string;
  mealType: MealType;
  ingredients: string[];
  dietaryTypes: DietaryType[];
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

interface MealNutritionTotals {
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

const mealLibrary: MealTemplate[] = [
  // BREAKFAST
  {
    name: "Oats with Banana and Almonds",
    mealType: "breakfast",
    ingredients: ["oats", "banana", "almonds", "milk"],
    dietaryTypes: ["vegetarian", "eggetarian"],
    calories: 350,
    proteinGrams: 15,
    carbohydrateGrams: 52,
    fatGrams: 10,
  },
  {
    name: "Besan Chilla",
    mealType: "breakfast",
    ingredients: ["besan", "onion", "tomato", "spices"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 280,
    proteinGrams: 14,
    carbohydrateGrams: 35,
    fatGrams: 9,
  },
  {
    name: "Paneer Sandwich",
    mealType: "breakfast",
    ingredients: ["paneer", "whole wheat bread", "vegetables"],
    dietaryTypes: ["vegetarian", "eggetarian"],
    calories: 380,
    proteinGrams: 22,
    carbohydrateGrams: 42,
    fatGrams: 13,
  },
  {
    name: "Tofu Sandwich",
    mealType: "breakfast",
    ingredients: ["tofu", "whole wheat bread", "vegetables"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 340,
    proteinGrams: 20,
    carbohydrateGrams: 40,
    fatGrams: 10,
  },
  {
    name: "Boiled Eggs with Toast",
    mealType: "breakfast",
    ingredients: ["eggs", "whole wheat bread"],
    dietaryTypes: ["eggetarian", "non_vegetarian"],
    calories: 320,
    proteinGrams: 20,
    carbohydrateGrams: 30,
    fatGrams: 13,
  },
  {
    name: "Vegetable Poha",
    mealType: "breakfast",
    ingredients: ["poha", "onion", "peas", "peanuts"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 300,
    proteinGrams: 8,
    carbohydrateGrams: 48,
    fatGrams: 9,
  },

  // LUNCH
  {
    name: "Roti with Dal and Sabji",
    mealType: "lunch",
    ingredients: ["roti", "dal", "vegetables", "spices"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 450,
    proteinGrams: 18,
    carbohydrateGrams: 70,
    fatGrams: 10,
  },
  {
    name: "Rajma Rice",
    mealType: "lunch",
    ingredients: ["rajma", "rice", "onion", "tomato"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 480,
    proteinGrams: 17,
    carbohydrateGrams: 82,
    fatGrams: 8,
  },
  {
    name: "Paneer Bhurji with Roti",
    mealType: "lunch",
    ingredients: ["paneer", "roti", "onion", "tomato"],
    dietaryTypes: ["vegetarian", "eggetarian"],
    calories: 500,
    proteinGrams: 27,
    carbohydrateGrams: 48,
    fatGrams: 19,
  },
  {
    name: "Soya Chunks Pulao",
    mealType: "lunch",
    ingredients: ["soya chunks", "rice", "vegetables", "spices"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 460,
    proteinGrams: 30,
    carbohydrateGrams: 62,
    fatGrams: 9,
  },
  {
    name: "Grilled Chicken with Rice",
    mealType: "lunch",
    ingredients: ["chicken", "rice", "vegetables"],
    dietaryTypes: ["non_vegetarian"],
    calories: 520,
    proteinGrams: 42,
    carbohydrateGrams: 58,
    fatGrams: 12,
  },
  {
    name: "Chickpea Salad",
    mealType: "lunch",
    ingredients: ["chickpeas", "cucumber", "tomato", "onion"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 350,
    proteinGrams: 17,
    carbohydrateGrams: 52,
    fatGrams: 8,
  },

  // SNACKS
  {
    name: "Roasted Chana with Fruit",
    mealType: "snack",
    ingredients: ["roasted chana", "apple"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 200,
    proteinGrams: 9,
    carbohydrateGrams: 35,
    fatGrams: 3,
  },
  {
    name: "Greek Yogurt with Fruit",
    mealType: "snack",
    ingredients: ["greek yogurt", "banana", "berries"],
    dietaryTypes: ["vegetarian", "eggetarian"],
    calories: 220,
    proteinGrams: 18,
    carbohydrateGrams: 28,
    fatGrams: 4,
  },
  {
    name: "Soy Milk with Banana",
    mealType: "snack",
    ingredients: ["soy milk", "banana"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 180,
    proteinGrams: 8,
    carbohydrateGrams: 30,
    fatGrams: 4,
  },
  {
    name: "Boiled Eggs",
    mealType: "snack",
    ingredients: ["eggs"],
    dietaryTypes: ["eggetarian", "non_vegetarian"],
    calories: 155,
    proteinGrams: 13,
    carbohydrateGrams: 1,
    fatGrams: 11,
  },
  {
    name: "Sprouts Chaat",
    mealType: "snack",
    ingredients: ["sprouts", "onion", "tomato", "lemon"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 180,
    proteinGrams: 12,
    carbohydrateGrams: 28,
    fatGrams: 2,
  },
  {
    name: "Paneer Salad",
    mealType: "snack",
    ingredients: ["paneer", "cucumber", "tomato", "lettuce"],
    dietaryTypes: ["vegetarian", "eggetarian"],
    calories: 250,
    proteinGrams: 18,
    carbohydrateGrams: 12,
    fatGrams: 15,
  },

  // DINNER
  {
    name: "Dal with Roti and Sabji",
    mealType: "dinner",
    ingredients: ["dal", "roti", "vegetables"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 420,
    proteinGrams: 17,
    carbohydrateGrams: 65,
    fatGrams: 9,
  },
  {
    name: "Tofu Stir Fry with Rice",
    mealType: "dinner",
    ingredients: ["tofu", "rice", "broccoli", "vegetables"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 430,
    proteinGrams: 23,
    carbohydrateGrams: 55,
    fatGrams: 12,
  },
  {
    name: "Paneer Tikka with Roti",
    mealType: "dinner",
    ingredients: ["paneer", "roti", "yogurt", "spices"],
    dietaryTypes: ["vegetarian", "eggetarian"],
    calories: 480,
    proteinGrams: 28,
    carbohydrateGrams: 45,
    fatGrams: 18,
  },
  {
    name: "Chicken Curry with Rice",
    mealType: "dinner",
    ingredients: ["chicken", "rice", "tomato", "onion"],
    dietaryTypes: ["non_vegetarian"],
    calories: 510,
    proteinGrams: 40,
    carbohydrateGrams: 55,
    fatGrams: 14,
  },
  {
    name: "Moong Dal Khichdi",
    mealType: "dinner",
    ingredients: ["moong dal", "rice", "vegetables", "spices"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 380,
    proteinGrams: 16,
    carbohydrateGrams: 62,
    fatGrams: 7,
  },
  {
    name: "Chickpea Tofu Bowl",
    mealType: "dinner",
    ingredients: ["chickpeas", "tofu", "vegetables"],
    dietaryTypes: ["vegan", "vegetarian", "eggetarian"],
    calories: 420,
    proteinGrams: 25,
    carbohydrateGrams: 48,
    fatGrams: 13,
  },
];

const normalize = (value: string): string => {
  return value
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .trim();
};

const isMealAllowed = (
  meal: MealTemplate,
  input: NutritionRecommendationInput
): boolean => {
  const dietaryMatch = meal.dietaryTypes.includes(
    input.dietaryPreference
  );

  if (!dietaryMatch) {
    return false;
  }

  const searchableText = normalize(
    [
      meal.name,
      ...meal.ingredients,
    ].join(" ")
  );

  const hasAllergen = input.allergies.some((allergy) =>
    searchableText.includes(normalize(allergy))
  );

  if (hasAllergen) {
    return false;
  }

  const containsExcludedFood = input.excludedFoods.some(
    (food) =>
      searchableText.includes(normalize(food))
  );

  if (containsExcludedFood) {
    return false;
  }

  return true;
};

const calculateMealTotals = (
  meals: MealTemplate[]
): MealNutritionTotals => {
  return meals.reduce(
    (totals, meal) => ({
      calories: totals.calories + meal.calories,
      proteinGrams:
        totals.proteinGrams + meal.proteinGrams,
      carbohydrateGrams:
        totals.carbohydrateGrams +
        meal.carbohydrateGrams,
      fatGrams: totals.fatGrams + meal.fatGrams,
    }),
    {
      calories: 0,
      proteinGrams: 0,
      carbohydrateGrams: 0,
      fatGrams: 0,
    }
  );
};

const selectMeals = (
  eligibleMeals: MealTemplate[],
  mealsPerDay: number
): MealTemplate[] => {
  const selectedMeals: MealTemplate[] = [];

  const mealTypes: MealType[] = [
    "breakfast",
    "lunch",
    "snack",
    "dinner",
  ];

  // First, select one meal from each available category.
  for (const mealType of mealTypes) {
    if (selectedMeals.length >= mealsPerDay) {
      break;
    }

    const meal = eligibleMeals.find(
      (item) =>
        item.mealType === mealType &&
        !selectedMeals.some(
          (selected) => selected.name === item.name
        )
    );

    if (meal) {
      selectedMeals.push(meal);
    }
  }

  // Fill remaining slots with other eligible meals.
  for (const meal of eligibleMeals) {
    if (selectedMeals.length >= mealsPerDay) {
      break;
    }

    const alreadySelected = selectedMeals.some(
      (selected) => selected.name === meal.name
    );

    if (!alreadySelected) {
      selectedMeals.push(meal);
    }
  }

  return selectedMeals;
};

export const generateMealRecommendations = (
  input: NutritionRecommendationInput
) => {
  // This calorie estimation is not intended for people under 18.
  if (input.age < 18) {
    throw new AppError(
      "Personalized calorie recommendations are not available for users under 18.",
      400
    );
  }

  const nutritionRequirements =
    calculateNutritionRequirements(input);

  const eligibleMeals = mealLibrary.filter((meal) =>
    isMealAllowed(meal, input)
  );

  if (eligibleMeals.length < input.mealsPerDay) {
    throw new AppError(
      "Not enough meals available for your dietary preferences, allergies, and excluded foods.",
      400
    );
  }

  const recommendedMeals = selectMeals(
    eligibleMeals,
    input.mealsPerDay
  );

  if (recommendedMeals.length < input.mealsPerDay) {
    throw new AppError(
      "Unable to generate the requested number of meals.",
      400
    );
  }

  const estimatedTotals =
    calculateMealTotals(recommendedMeals);

  return {
    nutritionTargets: {
      calories: nutritionRequirements.targetCalories,
      proteinGrams:
        nutritionRequirements.macros.proteinGrams,
      carbohydrateGrams:
        nutritionRequirements.macros.carbohydrateGrams,
      fatGrams:
        nutritionRequirements.macros.fatGrams,
    },

    dietaryPreference: input.dietaryPreference,

    mealsPerDay: input.mealsPerDay,

    meals: recommendedMeals.map((meal) => ({
      name: meal.name,
      mealType: meal.mealType,
      ingredients: meal.ingredients,
      calories: meal.calories,
      proteinGrams: meal.proteinGrams,
      carbohydrateGrams: meal.carbohydrateGrams,
      fatGrams: meal.fatGrams,
    })),

    estimatedTotals,

    note:
      "Meal nutrition values are approximate per-serving estimates. Portions are not dynamically adjusted to match your calorie and macronutrient targets. Check food labels and ingredient details, and consult a qualified dietitian for personalized nutrition advice. Allergy filtering is ingredient-name based and does not guarantee protection against cross-contact.",
  };
};
