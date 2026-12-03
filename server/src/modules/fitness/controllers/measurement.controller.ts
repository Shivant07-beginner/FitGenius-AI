
import { Request, Response, NextFunction } from "express";

import {
  createMeasurement,
  getAllMeasurements,
  getMeasurementById,
  updateMeasurement,
  deleteMeasurement,
} from "../services/measurement.sevice";

import {
  createMeasurementSchema,
  updateMeasurementSchema,
} from "../validators/measurement.schema";

// 1. Create measurement
export const createMeasurementHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const input = createMeasurementSchema.parse(req.body);

    const measurement = await createMeasurement(
      res.locals.userId,
      input
    );

    res.status(201).json({
      success: true,
      message: "Body measurement recorded successfully",
      data: measurement,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get all measurements
export const getAllMeasurementsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const measurements = await getAllMeasurements(
      res.locals.userId
    );

    res.status(200).json({
      success: true,
      data: measurements,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get measurement by ID
export const getMeasurementByIdHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const measurement = await getMeasurementById(
      res.locals.userId,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      data: measurement,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Update measurement
export const updateMeasurementHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const input = updateMeasurementSchema.parse(req.body);

    const measurement = await updateMeasurement(
      res.locals.userId,
      req.params.id as string,
      input
    );

    res.status(200).json({
      success: true,
      message: "Body measurement updated successfully",
      data: measurement,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Delete measurement
export const deleteMeasurementHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await deleteMeasurement(
      res.locals.userId,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Body measurement deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
