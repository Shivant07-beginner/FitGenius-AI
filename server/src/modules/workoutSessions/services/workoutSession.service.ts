
import { Op, Transaction } from "sequelize";
import { sequelize } from "../../../config/database";
import {
    User,
  WorkoutPlan,
  WorkoutSession,
  SessionExercise,
  SetLog,
  Exercise,
} from "../../../models";

import type {
  StartWorkoutInput,
  CreateSetInput,
  UpdateSetInput,
} from "../validators/workoutSession.schema";
import { AppError } from "../../../utils/AppError";

async function findOwnedSession(userId: string, sessionId: string) {
  const session = await WorkoutSession.findOne({
    where: { id: sessionId, userId },
  });

  if (!session) {
    throw new AppError("Workout session not found", 404);
  }

  return session;
}

async function findOwnedSessionExercise(
  userId: string,
  sessionId: string,
  sessionExerciseId: string
) {
  await findOwnedSession(userId, sessionId);

  const sessionExercise = await SessionExercise.findOne({
    where: { id: sessionExerciseId, sessionId },
  });

  if (!sessionExercise) {
    throw new AppError("Session exercise not found", 404);
  }

  return sessionExercise;
}


export async function startWorkout(
  userId: string,
  input: StartWorkoutInput
) {
  return sequelize.transaction(async (transaction: Transaction) => {
    // STEP 1: Lock the user's database row.
    // Concurrent workout-start requests for this user
    // must wait until this transaction finishes.
    const user = await User.findByPk(userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    // STEP 2: Check for an existing active workout.
    const activeSession = await WorkoutSession.findOne({
      where: {
        userId,
        status: "in_progress",
      },
      transaction,
    });

    if (activeSession) {
      throw new AppError(
        "You already have an active workout session",
        409
      );
    }

    // STEP 3: Verify workout plan ownership.
    const workoutPlan = await WorkoutPlan.findOne({
      where: {
        id: input.workoutPlanId,
        userId,
      },
      transaction,
    });

    if (!workoutPlan) {
      throw new AppError("Workout plan not found", 404);
    }

    // STEP 4: Prepare exercise filters.
    const exerciseWhere: Record<string, unknown> = {
      workoutPlanId: workoutPlan.id,
    };

    if (input.dayNumber !== undefined) {
      exerciseWhere.dayNumber = input.dayNumber;
    }

    // STEP 5: Fetch exercises in the correct order.
    const exercises = await Exercise.findAll({
      where: exerciseWhere,
      order: [
        ["dayNumber", "ASC"],
        ["sortOrder", "ASC"],
      ],
      transaction,
    });

    if (exercises.length === 0) {
      throw new AppError(
        "No exercises found for this workout",
        400
      );
    }

    // STEP 6: Create workout session.
    const session = await WorkoutSession.create(
      {
        userId,
        workoutPlanId: workoutPlan.id,
        notes: input.notes ?? null,
      },
      { transaction }
    );

    // STEP 7: Create exercise snapshots.
    await SessionExercise.bulkCreate(
      exercises.map((exercise) => ({
        sessionId: session.id,
        exerciseId: exercise.id,
        name: exercise.name,
        muscleGroup: exercise.muscleGroup,
        plannedSets: exercise.sets,
        plannedReps: exercise.reps,
        restSeconds: exercise.restSeconds,
        dayNumber: exercise.dayNumber,
        sortOrder: exercise.sortOrder,
      })),
      { transaction }
    );

    // STEP 8: Return the created session with exercises.
    return WorkoutSession.findByPk(session.id, {
      include: [
        {
          model: SessionExercise,
          as: "exercises",
        },
      ],
      transaction,
    });
  });
}

export async function getActiveWorkout(userId: string) {
  return WorkoutSession.findOne({
    where: { userId, status: "in_progress" },
    include: [
      {
        model: SessionExercise,
        as: "exercises",
        include: [{ model: SetLog, as: "sets" }],
      },
    ],
    order: [
      [{ model: SessionExercise, as: "exercises" }, "dayNumber", "ASC"],
      [{ model: SessionExercise, as: "exercises" }, "sortOrder", "ASC"],
    ],
  });
}

export async function getWorkoutHistory(userId: string) {
  return WorkoutSession.findAll({
    where: {
      userId,
      status: { [Op.in]: ["completed", "cancelled"] },
    },
    include: [{ model: SessionExercise, as: "exercises" }],
    order: [["startedAt", "DESC"]],
  });
}

export async function getWorkoutSessionById(
  userId: string,
  sessionId: string
) {
  const session = await WorkoutSession.findOne({
    where: { id: sessionId, userId },
    include: [
      {
        model: SessionExercise,
        as: "exercises",
        include: [{ model: SetLog, as: "sets" }],
      },
    ],
  });

  if (!session) {
    throw new AppError("Workout session not found", 404);
  }

  return session;
}

export async function completeWorkout(
  userId: string,
  sessionId: string,
  notes?: string
) {
  const session = await findOwnedSession(userId, sessionId);

  if (session.status !== "in_progress") {
    throw new AppError("Only active sessions can be completed", 400);
  }

  const completedAt = new Date();
  const durationSeconds = Math.max(
    0,
    Math.floor(
      (completedAt.getTime() - session.startedAt.getTime()) / 1000
    )
  );

  await session.update({
    status: "completed",
    completedAt,
    durationSeconds,
    ...(notes !== undefined ? { notes } : {}),
  });

  return getWorkoutSessionById(userId, sessionId);
}

export async function createSetLog(
  userId: string,
  sessionId: string,
  sessionExerciseId: string,
  input: CreateSetInput
) {
  const session = await findOwnedSession(userId, sessionId);

  if (session.status !== "in_progress") {
    throw new AppError("Cannot add sets to an inactive workout", 400);
  }

  const sessionExercise = await findOwnedSessionExercise(
    userId,
    sessionId,
    sessionExerciseId
  );

  const existingSet = await SetLog.findOne({
    where: {
      sessionExerciseId: sessionExercise.id,
      setNumber: input.setNumber,
    },
  });

  if (existingSet) {
    throw new AppError("This set number already exists", 409);
  }

  return SetLog.create({
    sessionExerciseId: sessionExercise.id,
    ...input,
    completedAt: input.isCompleted ? new Date() : null,
  });
}

export async function updateSetLog(
  userId: string,
  sessionId: string,
  sessionExerciseId: string,
  setLogId: string,
  input: UpdateSetInput
) {
  const session = await findOwnedSession(userId, sessionId);

  if (session.status !== "in_progress") {
    throw new AppError("Cannot update sets in an inactive workout", 400);
  }

  const sessionExercise = await findOwnedSessionExercise(
    userId,
    sessionId,
    sessionExerciseId
  );

  const setLog = await SetLog.findOne({
    where: {
      id: setLogId,
      sessionExerciseId: sessionExercise.id,
    },
  });

  if (!setLog) {
    throw new AppError("Set log not found", 404);
  }

  await setLog.update({
    ...input,
    ...(input.isCompleted === true
      ? { completedAt: new Date() }
      : {}),
    ...(input.isCompleted === false
      ? { completedAt: null }
      : {}),
  });

  return setLog;
}

export async function deleteSetLog(
  userId: string,
  sessionId: string,
  sessionExerciseId: string,
  setLogId: string
) {
  const session = await findOwnedSession(userId, sessionId);

  if (session.status !== "in_progress") {
    throw new AppError("Cannot delete sets from an inactive workout", 400);
  }

  const sessionExercise = await findOwnedSessionExercise(
    userId,
    sessionId,
    sessionExerciseId
  );

  const setLog = await SetLog.findOne({
    where: {
      id: setLogId,
      sessionExerciseId: sessionExercise.id,
    },
  });

  if (!setLog) {
    throw new AppError("Set log not found", 404);
  }

  await setLog.destroy();
}
