
import { FitnessGoal } from "../../../models";
import { AppError } from "../../../utils/AppError";
import {
  CreateGoalInput,
  UpdateGoalInput,
} from "../validators/goal.schema";

// 1. Create a fitness goal
export const createGoal = async (
  userId: string,
  input: CreateGoalInput
) => {
  const goal = await FitnessGoal.create({
    userId,
    goalType: input.goalType,
    targetWeightKg: input.targetWeightKg ?? null,
    targetDate: input.targetDate ?? null,
    description: input.description ?? null,
    isActive: true,
  });

  return goal;
};

// 2. Get all goals belonging to a user
export const getAllGoals = async (userId: string) => {
  return FitnessGoal.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });
};

// 3. Get one goal by ID
export const getGoalById = async (
  userId: string,
  goalId: string
) => {
  const goal = await FitnessGoal.findOne({
    where: {
      id: goalId,
      userId,
    },
  });

  if (!goal) {
    throw new AppError("Fitness goal not found", 404);
  }

  return goal;
};

// 4. Update a goal

export const updateGoal = async (
  userId: string,
  goalId: string,
  input: UpdateGoalInput
) => {
  const goal = await FitnessGoal.findOne({
    where: { id: goalId, userId },
  });

  if (!goal) {
    throw new AppError("Fitness goal not found", 404);
  }

  await goal.update({
    ...(input.goalType !== undefined && {
      goalType: input.goalType,
    }),
    ...(input.targetWeightKg !== undefined && {
      targetWeightKg: input.targetWeightKg,
    }),
    ...(input.targetDate !== undefined && {
      targetDate: input.targetDate,
    }),
    ...(input.description !== undefined && {
      description: input.description,
    }),
    ...(input.isActive !== undefined && {
      isActive: input.isActive,
    }),
  });

  return goal;
};

// 5. Delete a goal
export const deleteGoal = async (
  userId: string,
  goalId: string
) => {
  const goal = await FitnessGoal.findOne({
    where: {
      id: goalId,
      userId,
    },
  });

  if (!goal) {
    throw new AppError("Fitness goal not found", 404);
  }

  await goal.destroy();

  return goal;
};
