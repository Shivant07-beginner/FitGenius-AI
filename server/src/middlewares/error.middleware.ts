
import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import multer from "multer";

import {
  UniqueConstraintError,
  ValidationError as SequelizeValidationError,
} from "sequelize";

import { AppError } from "../utils/AppError";
import { env } from "../config/env";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  req,
  res,
  next
) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = 500;
  let message = "Internal server error";
  let details: unknown;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;

  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Request validation failed";

    details = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

  } else if (error instanceof multer.MulterError) {
    statusCode = 400;

    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        message = "Image size must not exceed 5 MB";
        break;

      case "LIMIT_FILE_COUNT":
        message = "Only one image can be uploaded at a time";
        break;

      case "LIMIT_UNEXPECTED_FILE":
        message = "Unexpected upload field. Use the field name 'image'";
        break;

      default:
        message = "File upload failed";
    }

  } else if (error instanceof UniqueConstraintError) {
    statusCode = 409;
    message = "A record with this information already exists";

  } else if (error instanceof SequelizeValidationError) {
    statusCode = 400;
    message = "Database validation failed";

    details = error.errors.map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  if (statusCode >= 500) {
    console.error("\n========== SERVER ERROR ==========");
    console.error("Request:", req.method, req.originalUrl);
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);

    if (error.parent) {
      console.error("MySQL error code:", error.parent.code);
      console.error("MySQL error message:", error.parent.sqlMessage);
      console.error("MySQL error errno:", error.parent.errno);
    }

    if (error.sql) {
      console.error("Generated SQL:", error.sql);
    }

    console.error("Complete error:", error);
    console.error("==================================\n");
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.NODE_ENV === "development"
      ? { stack: error.stack }
      : {}),
  });
};
