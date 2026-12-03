
import { Op } from "sequelize";

import {
  WorkoutSession,
  SessionExercise,
  SetLog,
} from "../../../models";

type RecoveryStatus =
  | "recovered"
  | "recovering"
  | "recently_trained";

interface RecoverySet {
  weightKg: number | string;
  reps: number;
  isCompleted: boolean;
}

interface RecoveryExercise {
  name: string;
  muscleGroup: string;
  sets: RecoverySet[];
}

interface RecoverySession {
  id: string;
  status: string;
  startedAt: Date | string;
  completedAt: Date | string | null;
  exercises: RecoveryExercise[];
}

interface MuscleRecoveryData {
  muscleGroup: string;
  lastTrainedAt: Date;
  completedSets: number;
  totalReps: number;
  totalVolumeKg: number;
}

const MUSCLE_GROUPS = [
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "legs",
  "core",
  "full_body",
];

const RECENTLY_TRAINED_HOURS = 24;
const RECOVERING_HOURS = 48;
const HISTORY_DAYS = 30;

const getRecoveryStatus = (
  hoursSinceLastWorkout: number | null
): RecoveryStatus => {
  if (hoursSinceLastWorkout === null) {
    return "recovered";
  }

  if (hoursSinceLastWorkout < RECENTLY_TRAINED_HOURS) {
    return "recently_trained";
  }

  if (hoursSinceLastWorkout < RECOVERING_HOURS) {
    return "recovering";
  }

  return "recovered";
};

export const getMuscleRecovery = async (userId: string) => {
  const now = new Date();

  const historyStartDate = new Date(now);
  historyStartDate.setDate(
    historyStartDate.getDate() - HISTORY_DAYS
  );

  const rows = await WorkoutSession.findAll({
    where: {
      userId,
      status: "completed",
      startedAt: {
        [Op.gte]: historyStartDate,
      },
    },
    include: [
      {
        model: SessionExercise,
        as: "exercises",
        required: false,
        include: [
          {
            model: SetLog,
            as: "sets",
            required: false,
          },
        ],
      },
    ],
    order: [["startedAt", "DESC"]],
  });

  const sessions = rows.map(
    (row) =>
      row.get({ plain: true }) as unknown as RecoverySession
  );

  const muscleData = new Map<string, MuscleRecoveryData>();

  for (const session of sessions) {
    const sessionDate = new Date(
      session.completedAt ?? session.startedAt
    );

    for (const exercise of session.exercises ?? []) {
      const completedSets = (exercise.sets ?? []).filter(
        (set) => set.isCompleted
      );

      // Ignore exercises without completed sets.
      if (completedSets.length === 0) {
        continue;
      }

      const muscleGroup = exercise.muscleGroup;

      const totalReps = completedSets.reduce(
        (total, set) => total + Number(set.reps),
        0
      );

      const totalVolumeKg = completedSets.reduce(
        (total, set) =>
          total + Number(set.weightKg) * Number(set.reps),
        0
      );

      const existing = muscleData.get(muscleGroup);

      if (!existing) {
        muscleData.set(muscleGroup, {
          muscleGroup,
          lastTrainedAt: sessionDate,
          completedSets: completedSets.length,
          totalReps,
          totalVolumeKg,
        });
      } else {
        // Keep the most recent training date.
        if (
          sessionDate.getTime() >
          existing.lastTrainedAt.getTime()
        ) {
          existing.lastTrainedAt = sessionDate;
        }

        existing.completedSets += completedSets.length;
        existing.totalReps += totalReps;
        existing.totalVolumeKg += totalVolumeKg;
      }
    }
  }

  const muscles = MUSCLE_GROUPS.map((muscleGroup) => {
    const data = muscleData.get(muscleGroup);

    const lastTrainedAt = data?.lastTrainedAt ?? null;

    const hoursSinceLastWorkout = lastTrainedAt
      ? Math.max(
          0,
          Math.round(
            (now.getTime() - lastTrainedAt.getTime()) /
              (1000 * 60 * 60)
          )
        )
      : null;

    const recoveryStatus = getRecoveryStatus(
      hoursSinceLastWorkout
    );

    return {
      muscleGroup,
      lastTrainedAt,
      hoursSinceLastWorkout,
      recoveryStatus,
      completedSets: data?.completedSets ?? 0,
      totalReps: data?.totalReps ?? 0,
      totalVolumeKg: Number(
        (data?.totalVolumeKg ?? 0).toFixed(2)
      ),
    };
  });

  const recoveredMuscles = muscles.filter(
    (muscle) => muscle.recoveryStatus === "recovered"
  );

  const recoveringMuscles = muscles.filter(
    (muscle) => muscle.recoveryStatus === "recovering"
  );

  const recentlyTrainedMuscles = muscles.filter(
    (muscle) => muscle.recoveryStatus === "recently_trained"
  );

  return {
    summary: {
      totalMuscleGroups: muscles.length,
      recovered: recoveredMuscles.length,
      recovering: recoveringMuscles.length,
      recentlyTrained: recentlyTrainedMuscles.length,
      suggestedWorkoutFocus: recoveredMuscles.map(
        (muscle) => muscle.muscleGroup
      ),
    },

    muscles,

    recommendations: [
      ...(recentlyTrainedMuscles.length > 0
        ? [
            "Avoid training recently trained muscle groups again immediately.",
          ]
        : []),

      ...(recoveringMuscles.length > 0
        ? [
            "Consider giving recovering muscle groups more rest before training them again.",
          ]
        : []),

      ...(recoveredMuscles.length > 0
        ? [
            "Recovered muscle groups may be considered for your next workout.",
          ]
        : []),

      "Recovery status is an estimate based on workout history, not a medical assessment.",
    ],

    calculatedAt: now,
  };
};
