
import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import { AppError } from "../../../utils/AppError";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const storage = multer.memoryStorage();

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  callback: FileFilterCallback
) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return callback(
      new AppError(
        "Only JPEG, PNG and WebP images are allowed",
        400
      )
    );
  }

  callback(null, true);
};

export const uploadFoodImage = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
  fileFilter,
}).single("image");