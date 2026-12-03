
import { Exercise, WorkoutPlan } from "../../../models";
import { AppError } from "../../../utils/AppError";

import {
  CreateWorkoutPlanInput,
  UpdateWorkoutPlanInput,
} from "../validators/workout.schema";

export const createWorkoutPlan = async (
  userId: string,
  input: CreateWorkoutPlanInput
) => {
  return await WorkoutPlan.create({
    userId,
    name: input.name,
    description: input.description ?? null,
    goalType: input.goalType ?? "improve_fitness",
    difficulty: input.difficulty ?? "beginner",
    durationWeeks: input.durationWeeks ?? 4,
    daysPerWeek: input.daysPerWeek ?? 3,
    isActive: true,
  });
};

export const getAllWorkoutPlans = async (userId: string) => {
  return await WorkoutPlan.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });
};


export const getWorkoutPlanById = async (
  userId: string,
  workoutPlanId: string
) => {
  const workoutPlan = await WorkoutPlan.findOne({
    where: {
      id: workoutPlanId,
      userId,
    },
    include: [
      {
        model: Exercise,
        as: "exercises",
      },
    ],
    order: [
      [{ model: Exercise, as: "exercises" }, "dayNumber", "ASC"],
      [{ model: Exercise, as: "exercises" }, "sortOrder", "ASC"],
    ],
  });

  if (!workoutPlan) {
    throw new AppError("Workout plan not found", 404);
  }

  return workoutPlan;
};


export const updateWorkoutPlan = async (
  userId: string,
  workoutPlanId: string,
  input: UpdateWorkoutPlanInput
) => {
  const workoutPlan = await getWorkoutPlanById(
    userId,
    workoutPlanId
  );

  await workoutPlan.update(input);

  return workoutPlan;
};

export const deleteWorkoutPlan = async (
  userId: string,
  workoutPlanId: string
) => {
  const workoutPlan = await getWorkoutPlanById(
    userId,
    workoutPlanId
  );

  await workoutPlan.destroy();

  return workoutPlan;
};
