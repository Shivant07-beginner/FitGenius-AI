
import { BodyMeasurement } from "../../../models";

import { AppError } from "../../../utils/AppError";

// Safely calculate measurement difference
const calculateChange = (
  current: number | string | null,
  previous: number | string | null
): number | null => {
  if (current === null || previous === null) {
    return null;
  }

  return Number((Number(current) - Number(previous)).toFixed(2));
};

// Get user's progress summary
export const getProgressSummary = async (userId: string) => {
  const measurements = await BodyMeasurement.findAll({
    where: { userId },
    order: [
      ["recordedAt", "DESC"],
      ["createdAt", "DESC"],
    ],
    limit: 30,
  });

  if (measurements.length === 0) {
    throw new AppError("No body measurements found", 404);
  }

  const latest = measurements[0];
  const previous = measurements[1] ?? null;

  return {
    current: {
      weightKg: Number(latest.weightKg),
      waistCm: latest.waistCm === null ? null : Number(latest.waistCm),
      chestCm: latest.chestCm === null ? null : Number(latest.chestCm),
      hipCm: latest.hipCm === null ? null : Number(latest.hipCm),
      bodyFatPercentage:
        latest.bodyFatPercentage === null
          ? null
          : Number(latest.bodyFatPercentage),
      recordedAt: latest.recordedAt,
    },

    previous: previous
      ? {
          weightKg: Number(previous.weightKg),
          waistCm:
            previous.waistCm === null ? null : Number(previous.waistCm),
          chestCm:
            previous.chestCm === null ? null : Number(previous.chestCm),
          hipCm:
            previous.hipCm === null ? null : Number(previous.hipCm),
          bodyFatPercentage:
            previous.bodyFatPercentage === null
              ? null
              : Number(previous.bodyFatPercentage),
          recordedAt: previous.recordedAt,
        }
      : null,

    changes: previous
      ? {
          weightKg: calculateChange(latest.weightKg, previous.weightKg),
          waistCm: calculateChange(latest.waistCm, previous.waistCm),
          chestCm: calculateChange(latest.chestCm, previous.chestCm),
          hipCm: calculateChange(latest.hipCm, previous.hipCm),
          bodyFatPercentage: calculateChange(
            latest.bodyFatPercentage,
            previous.bodyFatPercentage
          ),
        }
      : null,

    history: measurements.map((measurement) => ({
      id: measurement.id,
      weightKg: Number(measurement.weightKg),
      waistCm:
        measurement.waistCm === null ? null : Number(measurement.waistCm),
      recordedAt: measurement.recordedAt,
    })),
  };
};
