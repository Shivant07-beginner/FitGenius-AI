
import { Exercise, WorkoutPlan } from "../../../models";
import { AppError } from "../../../utils/AppError";

import {
  CreateExerciseInput,
  UpdateExerciseInput,
} from "../validators/exercise.schema";

// Verify workout plan ownership
const verifyWorkoutPlanOwnership = async (
  userId: string,
  workoutPlanId: string
) => {
  const workoutPlan = await WorkoutPlan.findOne({
    where: {
      id: workoutPlanId,
      userId,
    },
  });

  if (!workoutPlan) {
    throw new AppError("Workout plan not found", 404);
  }

  return workoutPlan;
};

// CREATE EXERCISE
export const createExercise = async (
  userId: string,
  workoutPlanId: string,
  input: CreateExerciseInput
) => {
  await verifyWorkoutPlanOwnership(userId, workoutPlanId);

  const exercise = await Exercise.create({
    workoutPlanId,
    name: input.name,
    description: input.description ?? null,
    muscleGroup: input.muscleGroup ?? "full_body",
    sets: input.sets ?? 3,
    reps: input.reps ?? 12,
    restSeconds: input.restSeconds ?? 60,
    dayNumber: input.dayNumber ?? 1,
    sortOrder: input.sortOrder ?? 1,
  });

  return exercise;
};

// GET ALL EXERCISES
export const getAllExercises = async (
  userId: string,
  workoutPlanId: string
) => {
  await verifyWorkoutPlanOwnership(userId, workoutPlanId);

  return await Exercise.findAll({
    where: {
      workoutPlanId,
    },
    order: [
      ["dayNumber", "ASC"],
      ["sortOrder", "ASC"],
      ["createdAt", "ASC"],
    ],
  });
};

// GET EXERCISE BY ID
export const getExerciseById = async (
  userId: string,
  workoutPlanId: string,
  exerciseId: string
) => {
  await verifyWorkoutPlanOwnership(userId, workoutPlanId);

  const exercise = await Exercise.findOne({
    where: {
      id: exerciseId,
      workoutPlanId,
    },
  });

  if (!exercise) {
    throw new AppError("Exercise not found", 404);
  }

  return exercise;
};

// UPDATE EXERCISE
export const updateExercise = async (
  userId: string,
  workoutPlanId: string,
  exerciseId: string,
  input: UpdateExerciseInput
) => {
  const exercise = await getExerciseById(
    userId,
    workoutPlanId,
    exerciseId
  );

  await exercise.update(input);

  return exercise;
};

// DELETE EXERCISE
export const deleteExercise = async (
  userId: string,
  workoutPlanId: string,
  exerciseId: string
) => {
  const exercise = await getExerciseById(
    userId,
    workoutPlanId,
    exerciseId
  );

  await exercise.destroy();

  return exercise;
};
