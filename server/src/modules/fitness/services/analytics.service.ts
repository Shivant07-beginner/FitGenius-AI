import {
  WorkoutSession,
  SessionExercise,
  SetLog,
} from "../../../models";

interface AnalyticsSet {
  weightKg: number | string;
  reps: number;
  isCompleted: boolean;
}

interface AnalyticsExercise {
  name: string;
  sets: AnalyticsSet[];
}

interface AnalyticsSession {
  id: string;
  status: "in_progress" | "completed" | "cancelled";
  startedAt: Date | string;
  durationSeconds: number | null;
  exercises: AnalyticsExercise[];
}

const toNumber = (value: number | string | null): number =>
  value === null ? 0 : Number(value);

const getDateKey = (date: Date): string =>
  date.toISOString().slice(0, 10);

export const getWorkoutAnalytics = async (userId: string) => {
  const rows = await WorkoutSession.findAll({
    where: { userId },
    include: [
      {
        model: SessionExercise,
        as: "exercises",
        include: [
          {
            model: SetLog,
            as: "sets",
          },
        ],
      },
    ],
    order: [["startedAt", "DESC"]],
  });

  const sessions = rows.map(
    (row) => row.get({ plain: true }) as unknown as AnalyticsSession
  );

  const completedSessions = sessions.filter(
    (session) => session.status === "completed"
  );

  let totalSets = 0;
  let totalReps = 0;
  let totalVolumeKg = 0;

  const personalRecords = new Map<
    string,
    {
      exerciseName: string;
      maxWeightKg: number;
      maxReps: number;
      bestSetVolumeKg: number;
      totalSets: number;
      totalVolumeKg: number;
    }
  >();

  // Calculate completed set statistics and exercise records
  for (const session of completedSessions) {
    for (const exercise of session.exercises ?? []) {
      for (const set of exercise.sets ?? []) {
        if (!set.isCompleted) continue;

        const weight = toNumber(set.weightKg);
        const reps = Number(set.reps);
        const volume = weight * reps;

        totalSets += 1;
        totalReps += reps;
        totalVolumeKg += volume;

        const key = exercise.name.trim().toLowerCase();

        const existing = personalRecords.get(key);

        if (!existing) {
          personalRecords.set(key, {
            exerciseName: exercise.name,
            maxWeightKg: weight,
            maxReps: reps,
            bestSetVolumeKg: volume,
            totalSets: 1,
            totalVolumeKg: volume,
          });
        } else {
          existing.maxWeightKg = Math.max(
            existing.maxWeightKg,
            weight
          );

          existing.maxReps = Math.max(existing.maxReps, reps);

          existing.bestSetVolumeKg = Math.max(
            existing.bestSetVolumeKg,
            volume
          );

          existing.totalSets += 1;
          existing.totalVolumeKg += volume;
        }
      }
    }
  }

  // Weekly activity: current day + previous 6 days
  const now = new Date();

  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - (6 - index)
      )
    );

    const dateKey = getDateKey(date);

    const count = completedSessions.filter(
      (session) =>
        getDateKey(new Date(session.startedAt)) === dateKey
    ).length;

    return {
      date: dateKey,
      workouts: count,
    };
  });

  // Monthly activity: current month + previous 5 months
  const monthlyActivity = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() - (5 - index),
        1
      )
    );

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();

    const count = completedSessions.filter((session) => {
      const sessionDate = new Date(session.startedAt);

      return (
        sessionDate.getUTCFullYear() === year &&
        sessionDate.getUTCMonth() === month
      );
    }).length;

    return {
      month: `${year}-${String(month + 1).padStart(2, "0")}`,
      workouts: count,
    };
  });

  const completedDuration = completedSessions.reduce(
    (total, session) => total + (session.durationSeconds ?? 0),
    0
  );

  const averageDuration =
    completedSessions.length > 0
      ? Math.round(completedDuration / completedSessions.length)
      : 0;

  const exerciseRecords = Array.from(personalRecords.values()).sort(
    (a, b) => b.bestSetVolumeKg - a.bestSetVolumeKg
  );

  const recentSessions = sessions.slice(0, 5).map((session) => ({
    id: session.id,
    status: session.status,
    startedAt: session.startedAt,
    durationSeconds: session.durationSeconds,
    exerciseCount: session.exercises?.length ?? 0,
  }));

  return {
    overview: {
      totalWorkouts: sessions.length,
      completedWorkouts: completedSessions.length,
      inProgressWorkouts: sessions.filter(
        (session) => session.status === "in_progress"
      ).length,
      cancelledWorkouts: sessions.filter(
        (session) => session.status === "cancelled"
      ).length,
      totalSets,
      totalReps,
      totalVolumeKg: Number(totalVolumeKg.toFixed(2)),
      totalDurationSeconds: completedDuration,
      averageDurationSeconds: averageDuration,
    },

    weeklyActivity,
    monthlyActivity,

    personalRecords: exerciseRecords.map((record) => ({
      ...record,
      totalVolumeKg: Number(record.totalVolumeKg.toFixed(2)),
      bestSetVolumeKg: Number(record.bestSetVolumeKg.toFixed(2)),
    })),

    recentSessions,
  };
};