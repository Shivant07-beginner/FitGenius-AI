
import { BodyMeasurement } from "../../../models";
import { AppError } from "../../../utils/AppError";

import {
  CreateMeasurementInput,
  UpdateMeasurementInput,
} from "../validators/measurement.schema";

// 1. Create measurement
export const createMeasurement = async (
  userId: string,
  input: CreateMeasurementInput
) => {
  const measurement = await BodyMeasurement.create({
    userId,
    weightKg: input.weightKg,
    waistCm: input.waistCm ?? null,
    chestCm: input.chestCm ?? null,
    hipCm: input.hipCm ?? null,
    bodyFatPercentage: input.bodyFatPercentage ?? null,
    recordedAt: input.recordedAt
      ? new Date(input.recordedAt)
      : new Date(),
  });

  return measurement;
};

// 2. Get all measurements
export const getAllMeasurements = async (userId: string) => {
  return BodyMeasurement.findAll({
    where: { userId },
    order: [["recordedAt", "DESC"]],
  });
};

// 3. Get measurement by ID
export const getMeasurementById = async (
  userId: string,
  measurementId: string
) => {
  const measurement = await BodyMeasurement.findOne({
    where: {
      id: measurementId,
      userId,
    },
  });

  if (!measurement) {
    throw new AppError("Body measurement not found", 404);
  }

  return measurement;
};

// 4. Update measurement
export const updateMeasurement = async (
  userId: string,
  measurementId: string,
  input: UpdateMeasurementInput
) => {
  const measurement = await BodyMeasurement.findOne({
    where: {
      id: measurementId,
      userId,
    },
  });

  if (!measurement) {
    throw new AppError("Body measurement not found", 404);
  }

  await measurement.update({
    ...(input.weightKg !== undefined && {
      weightKg: input.weightKg,
    }),

    ...(input.waistCm !== undefined && {
      waistCm: input.waistCm,
    }),

    ...(input.chestCm !== undefined && {
      chestCm: input.chestCm,
    }),

    ...(input.hipCm !== undefined && {
      hipCm: input.hipCm,
    }),

    ...(input.bodyFatPercentage !== undefined && {
      bodyFatPercentage: input.bodyFatPercentage,
    }),

    ...(input.recordedAt !== undefined && {
      recordedAt: new Date(input.recordedAt),
    }),
  });

  return measurement;
};

// 5. Delete measurement
export const deleteMeasurement = async (
  userId: string,
  measurementId: string
) => {
  const measurement = await BodyMeasurement.findOne({
    where: {
      id: measurementId,
      userId,
    },
  });

  if (!measurement) {
    throw new AppError("Body measurement not found", 404);
  }

  await measurement.destroy();

  return measurement;
};
