
import { Request, Response, NextFunction } from "express";
import {
  startWorkoutSchema,
  createSetSchema,
  updateSetSchema,
  completeWorkoutSchema,
} from "../validators/workoutSession.schema";

import * as workoutSessionService from "../services/workoutSession.service";

function getUserId(res: Response): string {
  const userId = res.locals.userId as string;

  if (!userId) {
    throw new Error("Authenticated user ID missing");
  }

  return userId;
}

function getParam(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !value) {
    throw new Error("Invalid route parameter");
  }

  return value;
}

export async function startWorkoutHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = startWorkoutSchema.parse(req.body);
    const data = await workoutSessionService.startWorkout(
      getUserId(res),
      input
    );

    res.status(201).json({
      success: true,
      message: "Workout session started successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getActiveWorkoutHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await workoutSessionService.getActiveWorkout(getUserId(res));

    res.status(200).json({
      success: true,
      message: data
        ? "Active workout retrieved successfully"
        : "No active workout found",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getWorkoutHistoryHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await workoutSessionService.getWorkoutHistory(getUserId(res));

    res.status(200).json({
      success: true,
      message: "Workout history retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getWorkoutSessionByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const sessionId = getParam(req.params.sessionId);
    const data = await workoutSessionService.getWorkoutSessionById(
      getUserId(res),
      sessionId
    );

    res.status(200).json({
      success: true,
      message: "Workout session retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function completeWorkoutHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const sessionId = getParam(req.params.sessionId);
    const input = completeWorkoutSchema.parse(req.body);

    const data = await workoutSessionService.completeWorkout(
      getUserId(res),
      sessionId,
      input.notes
    );

    res.status(200).json({
      success: true,
      message: "Workout completed successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function createSetLogHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const sessionId = getParam(req.params.sessionId);
    const sessionExerciseId = getParam(req.params.sessionExerciseId);
    const input = createSetSchema.parse(req.body);

    const data = await workoutSessionService.createSetLog(
      getUserId(res),
      sessionId,
      sessionExerciseId,
      input
    );

    res.status(201).json({
      success: true,
      message: "Set logged successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSetLogHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const sessionId = getParam(req.params.sessionId);
    const sessionExerciseId = getParam(req.params.sessionExerciseId);
    const setLogId = getParam(req.params.setLogId);
    const input = updateSetSchema.parse(req.body);

    const data = await workoutSessionService.updateSetLog(
      getUserId(res),
      sessionId,
      sessionExerciseId,
      setLogId,
      input
    );

    res.status(200).json({
      success: true,
      message: "Set updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteSetLogHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const sessionId = getParam(req.params.sessionId);
    const sessionExerciseId = getParam(req.params.sessionExerciseId);
    const setLogId = getParam(req.params.setLogId);

    await workoutSessionService.deleteSetLog(
      getUserId(res),
      sessionId,
      sessionExerciseId,
      setLogId
    );

    res.status(200).json({
      success: true,
      message: "Set deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}
