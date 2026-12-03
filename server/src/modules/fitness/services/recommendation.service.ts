
import { Op } from "sequelize";

import {
  FitnessGoal,
  Exercise,
  WorkoutPlan,
  WorkoutSession,
  SessionExercise,
  SetLog,
} from "../../../models";

import { AppError } from "../../../utils/AppError";
import { RecommendationInput } from "../validators/recommendation.schema";
import { sequelize } from "../../../config/database";

type GoalType =
  | "weight_loss"
  | "muscle_gain"
  | "maintain_weight"
  | "improve_fitness";

type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "legs"
  | "core"
  | "full_body";

interface ExerciseTemplate {
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string[];
  movementType: "compound" | "isolation";
  beginnerSets: number;
  intermediateSets: number;
  advancedSets: number;
  reps: number;
  restSeconds: number;
}

interface WorkoutSplit {
  title: string;
  muscleGroups: MuscleGroup[];
  recovery?: boolean;
}

interface RecentTrainingContext {
  exerciseUsage: Map<string, number>;
  muscleLastTrained: Map<string, Date>;
}

// =============================================
// EXERCISE LIBRARY HELPERS
// =============================================

const compoundExerciseNames = new Set([
  "Push-ups",
  "Incline Push-ups",
  "Decline Push-ups",
  "Dumbbell Bench Press",
  "Barbell Bench Press",
  "Incline Barbell Bench Press",
  "Resistance Band Chest Press",
  "Pull-ups",
  "Chin-ups",
  "Dumbbell Rows",
  "Single Arm Dumbbell Rows",
  "Barbell Rows",
  "Resistance Band Rows",
  "Lat Pulldown",
  "Seated Cable Rows",
  "Dumbbell Shoulder Press",
  "Pike Push-ups",
  "Barbell Overhead Press",
  "Machine Shoulder Press",
  "Tricep Dips",
  "Close Grip Push-ups",
  "Bodyweight Squats",
  "Reverse Lunges",
  "Glute Bridges",
  "Dumbbell Goblet Squats",
  "Dumbbell Romanian Deadlifts",
  "Barbell Squats",
  "Barbell Deadlifts",
  "Leg Press",
  "Kettlebell Goblet Squats",
  "Mountain Climbers",
  "Hanging Knee Raises",
  "Burpees",
  "Kettlebell Swings",
  "Dumbbell Thrusters",
  "Barbell Thrusters",
  "Bear Crawls",
]);

const createExercise = (
  name: string,
  muscleGroup: MuscleGroup,
  equipment: string[],
  reps: number,
  restSeconds: number
): ExerciseTemplate => ({
  name,
  muscleGroup,
  equipment,
  movementType: compoundExerciseNames.has(name)
    ? "compound"
    : "isolation",
  beginnerSets: 2,
  intermediateSets: 3,
  advancedSets: 4,
  reps,
  restSeconds,
});

// =============================================
// 55-EXERCISE LIBRARY
// =============================================

const exerciseLibrary: ExerciseTemplate[] = [
  // CHEST
  createExercise("Push-ups", "chest", ["bodyweight"], 12, 60),
  createExercise("Incline Push-ups", "chest", ["bodyweight"], 12, 60),
  createExercise("Decline Push-ups", "chest", ["bodyweight"], 10, 60),
  createExercise("Dumbbell Bench Press", "chest", ["dumbbells"], 10, 90),
  createExercise("Dumbbell Chest Fly", "chest", ["dumbbells"], 12, 60),
  createExercise("Barbell Bench Press", "chest", ["barbell"], 8, 90),
  createExercise("Incline Barbell Bench Press", "chest", ["barbell"], 10, 90),
  createExercise("Resistance Band Chest Press", "chest", ["resistance_bands"], 12, 60),

  // BACK
  createExercise("Pull-ups", "back", ["pull_up_bar"], 8, 90),
  createExercise("Chin-ups", "back", ["pull_up_bar"], 8, 90),
  createExercise("Dumbbell Rows", "back", ["dumbbells"], 12, 90),
  createExercise("Single Arm Dumbbell Rows", "back", ["dumbbells"], 12, 60),
  createExercise("Barbell Rows", "back", ["barbell"], 10, 90),
  createExercise("Resistance Band Rows", "back", ["resistance_bands"], 12, 60),
  createExercise("Lat Pulldown", "back", ["machines"], 12, 90),
  createExercise("Seated Cable Rows", "back", ["machines"], 12, 90),

  // SHOULDERS
  createExercise("Dumbbell Shoulder Press", "shoulders", ["dumbbells"], 10, 90),
  createExercise("Dumbbell Lateral Raises", "shoulders", ["dumbbells"], 12, 60),
  createExercise("Dumbbell Front Raises", "shoulders", ["dumbbells"], 12, 60),
  createExercise("Pike Push-ups", "shoulders", ["bodyweight"], 8, 60),
  createExercise("Barbell Overhead Press", "shoulders", ["barbell"], 8, 90),
  createExercise("Machine Shoulder Press", "shoulders", ["machines"], 12, 90),

  // BICEPS
  createExercise("Dumbbell Bicep Curls", "biceps", ["dumbbells"], 12, 60),
  createExercise("Hammer Curls", "biceps", ["dumbbells"], 12, 60),
  createExercise("Barbell Bicep Curls", "biceps", ["barbell"], 10, 60),
  createExercise("Resistance Band Curls", "biceps", ["resistance_bands"], 12, 60),
  createExercise("Machine Preacher Curls", "biceps", ["machines"], 12, 60),

  // TRICEPS
  createExercise("Tricep Dips", "triceps", ["bodyweight"], 10, 60),
  createExercise("Close Grip Push-ups", "triceps", ["bodyweight"], 10, 60),
  createExercise("Dumbbell Overhead Tricep Extension", "triceps", ["dumbbells"], 12, 60),
  createExercise("Resistance Band Pushdowns", "triceps", ["resistance_bands"], 12, 60),
  createExercise("Cable Tricep Pushdowns", "triceps", ["machines"], 12, 60),

  // LEGS
  createExercise("Bodyweight Squats", "legs", ["bodyweight"], 15, 60),
  createExercise("Reverse Lunges", "legs", ["bodyweight"], 12, 60),
  createExercise("Glute Bridges", "legs", ["bodyweight"], 15, 60),
  createExercise("Dumbbell Goblet Squats", "legs", ["dumbbells"], 12, 90),
  createExercise("Dumbbell Romanian Deadlifts", "legs", ["dumbbells"], 12, 90),
  createExercise("Barbell Squats", "legs", ["barbell"], 8, 120),
  createExercise("Barbell Deadlifts", "legs", ["barbell"], 8, 120),
  createExercise("Leg Press", "legs", ["machines"], 12, 90),
  createExercise("Leg Curls", "legs", ["machines"], 12, 60),
  createExercise("Kettlebell Goblet Squats", "legs", ["kettlebell"], 12, 90),

  // CORE
  createExercise("Plank", "core", ["bodyweight"], 30, 45),
  createExercise("Side Plank", "core", ["bodyweight"], 30, 45),
  createExercise("Mountain Climbers", "core", ["bodyweight"], 20, 45),
  createExercise("Bicycle Crunches", "core", ["bodyweight"], 20, 45),
  createExercise("Dead Bug", "core", ["bodyweight"], 12, 45),
  createExercise("Dumbbell Russian Twists", "core", ["dumbbells"], 20, 45),
  createExercise("Cable Crunches", "core", ["machines"], 15, 60),
  createExercise("Hanging Knee Raises", "core", ["pull_up_bar"], 12, 60),

  // FULL BODY
  createExercise("Burpees", "full_body", ["bodyweight"], 10, 90),
  createExercise("Kettlebell Swings", "full_body", ["kettlebell"], 12, 60),
  createExercise("Dumbbell Thrusters", "full_body", ["dumbbells"], 10, 90),
  createExercise("Barbell Thrusters", "full_body", ["barbell"], 8, 120),
  createExercise("Bear Crawls", "full_body", ["bodyweight"], 20, 60),
];

// =============================================
// RECENT WORKOUT HISTORY
// =============================================

const getRecentTrainingContext = async (
  userId: string
): Promise<RecentTrainingContext> => {
  const since = new Date();
  since.setDate(since.getDate() - 14);

  const sessions = await WorkoutSession.findAll({
    where: {
      userId,
      status: "completed",
      startedAt: {
        [Op.gte]: since,
      },
    },
    include: [
      {
        model: SessionExercise,
        as: "exercises",
        include: [
          {
            model: SetLog,
            as: "sets",
            where: {
              isCompleted: true,
            },
            required: false,
          },
        ],
      },
    ],
    order: [["startedAt", "DESC"]],
  });

  const exerciseUsage = new Map<string, number>();
  const muscleLastTrained = new Map<string, Date>();

  for (const session of sessions) {
    // Recovery starts from the completion time when available.
    const sessionDate = new Date(
      session.completedAt ?? session.startedAt
    );

    for (const exercise of session.exercises ?? []) {
      if (!(exercise.sets ?? []).length) continue;

      const exerciseName = exercise.name.toLowerCase();
      const muscleGroup = exercise.muscleGroup as MuscleGroup;

      exerciseUsage.set(
        exerciseName,
        (exerciseUsage.get(exerciseName) ?? 0) + 1
      );

      const previousDate = muscleLastTrained.get(muscleGroup);

      if (!previousDate || sessionDate > previousDate) {
        muscleLastTrained.set(muscleGroup, sessionDate);
      }
    }
  }

  return {
    exerciseUsage,
    muscleLastTrained,
  };
};

// =============================================
// RECOVERY HELPERS
// =============================================

const getScheduledWorkoutDate = (
  dayNumber: number,
  daysPerWeek: number
): Date => {
  const date = new Date();

  // Estimate evenly spaced training days across the week.
  const daysBetweenWorkouts = 7 / daysPerWeek;

  const daysFromStart = Math.round(
    (dayNumber - 1) * daysBetweenWorkouts
  );

  date.setDate(date.getDate() + daysFromStart);

  return date;
};

const getRecoveryPenalty = (
  muscleGroup: MuscleGroup,
  muscleLastTrained: Map<string, Date>,
  scheduledWorkoutDate: Date
): number => {
  const lastTrained = muscleLastTrained.get(muscleGroup);

  if (!lastTrained) return 0;

  const elapsedHours =
    (scheduledWorkoutDate.getTime() - lastTrained.getTime()) /
    (1000 * 60 * 60);

  // Less than 24 hours: avoid this muscle group.
  if (elapsedHours < 24) return Infinity;

  // Between 24 and 48 hours: deprioritize it.
  if (elapsedHours < 48) return 1000;

  // 48 hours or more: normal priority.
  return 0;
};

// =============================================
// GENERAL HELPERS
// =============================================

const getDifficulty = (
  level: RecommendationInput["experienceLevel"]
) => level;

const getSets = (
  exercise: ExerciseTemplate,
  difficulty: RecommendationInput["experienceLevel"]
): number => {
  switch (difficulty) {
    case "beginner":
      return exercise.beginnerSets;
    case "intermediate":
      return exercise.intermediateSets;
    case "advanced":
      return exercise.advancedSets;
  }
};

const getExerciseLimit = (
  level: RecommendationInput["experienceLevel"]
): number => {
  switch (level) {
    case "beginner":
      return 4;
    case "intermediate":
      return 5;
    case "advanced":
      return 6;
  }
};

const getGoalDescription = (goal: GoalType): string => {
  const descriptions: Record<GoalType, string> = {
    weight_loss:
      "Build a consistent workout routine with strength and conditioning.",
    muscle_gain:
      "Focus on progressive strength training and muscle development.",
    maintain_weight:
      "Maintain strength, fitness, and consistent activity.",
    improve_fitness:
      "Improve overall strength, endurance, and fitness.",
  };

  return descriptions[goal];
};

// =============================================
// MUSCLE GROUP PRIORITIES
// =============================================

const getPreferredMuscles = (title: string): MuscleGroup[] => {
  switch (title) {
    case "Push Day":
      return ["chest", "chest", "shoulders", "triceps", "shoulders"];

    case "Pull Day":
      return ["back", "back", "biceps", "shoulders"];

    case "Leg Day":
    case "Lower Body":
      return ["legs", "legs", "legs", "core"];

    case "Upper Body":
      return ["chest", "back", "shoulders", "biceps", "triceps"];

    case "Full Body":
      return [
        "chest",
        "back",
        "legs",
        "core",
        "shoulders",
        "biceps",
        "triceps",
        "full_body",
      ];

    default:
      return [];
  }
};

// =============================================
// HISTORY + RECOVERY-AWARE EXERCISE SELECTION
// =============================================

const selectExercisesForDay = (
  candidates: ExerciseTemplate[],
  title: string,
  limit: number,
  dayNumber: number,
  lastUsedDay: Map<string, number>,
  exerciseUsage: Map<string, number>,
  muscleLastTrained: Map<string, Date>,
  scheduledWorkoutDate: Date
): ExerciseTemplate[] => {
  const selected: ExerciseTemplate[] = [];
  const selectedNames = new Set<string>();

  const preferredMuscles = getPreferredMuscles(title);

  const uniqueMuscles = [
    ...new Set([
      ...preferredMuscles,
      ...candidates.map((exercise) => exercise.muscleGroup),
    ]),
  ];

  const getBestCandidate = (
    muscleGroup: MuscleGroup
  ): ExerciseTemplate | undefined => {
    return candidates
      .filter((exercise) => {
        if (
          exercise.muscleGroup !== muscleGroup ||
          selectedNames.has(exercise.name)
        ) {
          return false;
        }

        const recoveryPenalty = getRecoveryPenalty(
          exercise.muscleGroup,
          muscleLastTrained,
          scheduledWorkoutDate
        );

        return recoveryPenalty !== Infinity;
      })
      .sort((a, b) => {
        const aRecovery = getRecoveryPenalty(
          a.muscleGroup,
          muscleLastTrained,
          scheduledWorkoutDate
        );

        const bRecovery = getRecoveryPenalty(
          b.muscleGroup,
          muscleLastTrained,
          scheduledWorkoutDate
        );

        if (aRecovery !== bRecovery) {
          return aRecovery - bRecovery;
        }

        const aUsage = exerciseUsage.get(a.name.toLowerCase()) ?? 0;
        const bUsage = exerciseUsage.get(b.name.toLowerCase()) ?? 0;

        if (aUsage !== bUsage) {
          return aUsage - bUsage;
        }

        const aRecent =
          lastUsedDay.get(a.name) === dayNumber - 1 ? 1 : 0;

        const bRecent =
          lastUsedDay.get(b.name) === dayNumber - 1 ? 1 : 0;

        if (aRecent !== bRecent) {
          return aRecent - bRecent;
        }

        const aLastUsed = lastUsedDay.get(a.name) ?? -1;
        const bLastUsed = lastUsedDay.get(b.name) ?? -1;

        if (aLastUsed !== bLastUsed) {
          return aLastUsed - bLastUsed;
        }

        if (a.movementType !== b.movementType) {
          return a.movementType === "compound" ? -1 : 1;
        }

        return a.name.localeCompare(b.name);
      })[0];
  };

  const addExercise = (muscleGroup: MuscleGroup): boolean => {
    if (selected.length >= limit) return false;

    const exercise = getBestCandidate(muscleGroup);

    if (!exercise) return false;

    selected.push(exercise);
    selectedNames.add(exercise.name);
    lastUsedDay.set(exercise.name, dayNumber);

    return true;
  };

  // First prioritize the split's preferred muscle groups.
  for (const muscleGroup of preferredMuscles) {
    addExercise(muscleGroup);

    if (selected.length >= limit) break;
  }

  // Fill remaining slots using available muscle groups.
  let added = true;

  while (selected.length < limit && added) {
    added = false;

    for (const muscleGroup of uniqueMuscles) {
      if (selected.length >= limit) break;

      if (addExercise(muscleGroup)) {
        added = true;
      }
    }
  }

  return selected;
};

// =============================================
// WEEKLY WORKOUT SPLIT
// =============================================

const getWeeklySplit = (daysPerWeek: number): WorkoutSplit[] => {
  const upper: MuscleGroup[] = [
    "chest",
    "back",
    "shoulders",
    "biceps",
    "triceps",
  ];

  const lower: MuscleGroup[] = ["legs", "core"];

  const push: MuscleGroup[] = ["chest", "shoulders", "triceps"];

  const pull: MuscleGroup[] = ["back", "biceps"];

  const legs: MuscleGroup[] = ["legs", "core"];

  const fullBody: MuscleGroup[] = [
    "chest",
    "back",
    "shoulders",
    "biceps",
    "triceps",
    "legs",
    "core",
    "full_body",
  ];

  if (daysPerWeek <= 3) {
    return Array.from({ length: daysPerWeek }, () => ({
      title: "Full Body",
      muscleGroups: fullBody,
    }));
  }

  if (daysPerWeek === 4) {
    return [
      { title: "Upper Body", muscleGroups: upper },
      { title: "Lower Body", muscleGroups: lower },
      { title: "Upper Body", muscleGroups: upper },
      { title: "Lower Body", muscleGroups: lower },
    ];
  }

  if (daysPerWeek === 5) {
    return [
      { title: "Upper Body", muscleGroups: upper },
      { title: "Lower Body", muscleGroups: lower },
      { title: "Upper Body", muscleGroups: upper },
      { title: "Lower Body", muscleGroups: lower },
      { title: "Full Body", muscleGroups: fullBody },
    ];
  }

  const pplSplit: WorkoutSplit[] = [
    { title: "Push Day", muscleGroups: push },
    { title: "Pull Day", muscleGroups: pull },
    { title: "Leg Day", muscleGroups: legs },
    { title: "Push Day", muscleGroups: push },
    { title: "Pull Day", muscleGroups: pull },
    { title: "Leg Day", muscleGroups: legs },
  ];

  if (daysPerWeek === 6) {
    return pplSplit;
  }

  return [
    ...pplSplit,
    {
      title: "Recovery Day",
      muscleGroups: [],
      recovery: true,
    },
  ];
};

// =============================================
// GENERATE WORKOUT RECOMMENDATION
// =============================================

export const generateWorkoutRecommendation = async (
  userId: string,
  input: RecommendationInput
) => {
  const activeGoal = await FitnessGoal.findOne({
    where: {
      userId,
      isActive: true,
    },
    order: [["createdAt", "DESC"]],
  });

  if (!activeGoal) {
    throw new AppError(
      "Please create an active fitness goal before requesting recommendations",
      400
    );
  }

  const goalType = activeGoal.goalType as GoalType;

  const validGoals: GoalType[] = [
    "weight_loss",
    "muscle_gain",
    "maintain_weight",
    "improve_fitness",
  ];

  if (!validGoals.includes(goalType)) {
    throw new AppError("Unsupported fitness goal", 400);
  }

  const difficulty = getDifficulty(input.experienceLevel);

  const availableExercises = exerciseLibrary.filter((exercise) =>
    exercise.equipment.some((item) =>
      input.equipment.includes(
        item as (typeof input.equipment)[number]
      )
    )
  );

  const focusedExercises = input.focusMuscles.includes("full_body")
    ? availableExercises
    : availableExercises.filter((exercise) =>
        input.focusMuscles.includes(exercise.muscleGroup)
      );

  if (focusedExercises.length === 0) {
    throw new AppError(
      "No suitable exercises found for the selected equipment and muscle groups",
      400
    );
  }

  const trainingContext = await getRecentTrainingContext(userId);

  const split = getWeeklySplit(input.daysPerWeek);
  const exerciseLimit = getExerciseLimit(input.experienceLevel);
  const lastUsedDay = new Map<string, number>();

  const weeklySchedule = split.map((day, index) => {
    const dayNumber = index + 1;

    if (day.recovery) {
      return {
        dayNumber,
        title: day.title,
        exercises: [],
      };
    }

    const scheduledWorkoutDate = getScheduledWorkoutDate(
      dayNumber,
      input.daysPerWeek
    );

    const dayExercises = focusedExercises.filter((exercise) =>
      day.muscleGroups.includes(exercise.muscleGroup)
    );

    const selectedExercises = selectExercisesForDay(
      dayExercises,
      day.title,
      exerciseLimit,
      dayNumber,
      lastUsedDay,
      trainingContext.exerciseUsage,
      trainingContext.muscleLastTrained,
      scheduledWorkoutDate
    );

    return {
      dayNumber,
      title:
        selectedExercises.length === 0
          ? "Recovery / Rest Day"
          : day.title,
      exercises: selectedExercises.map((exercise, exerciseIndex) => ({
        name: exercise.name,
        muscleGroup: exercise.muscleGroup,
        sets: getSets(exercise, difficulty),
        reps: exercise.reps,
        restSeconds: exercise.restSeconds,
        sortOrder: exerciseIndex + 1,
        equipment: exercise.equipment,
      })),
    };
  });

  const totalExercises = weeklySchedule.reduce(
    (total, day) => total + day.exercises.length,
    0
  );

  if (totalExercises === 0) {
    throw new AppError(
      "Unable to generate a workout with the selected preferences",
      400
    );
  }

  return {
    goal: {
      type: goalType,
      description: getGoalDescription(goalType),
      targetWeightKg: activeGoal.targetWeightKg,
      targetDate: activeGoal.targetDate,
    },
    recommendation: {
      difficulty,
      durationWeeks: input.durationWeeks,
      daysPerWeek: input.daysPerWeek,
      equipment: input.equipment,
      focusMuscles: input.focusMuscles,
      weeklySchedule,
    },
    generatedAt: new Date(),
  };
};

// =============================================
// GENERATE AND SAVE WORKOUT RECOMMENDATION
// =============================================

export const generateAndSaveWorkoutRecommendation = async (
  userId: string,
  input: RecommendationInput
) => {
  const result = await generateWorkoutRecommendation(userId, input);

  return await sequelize.transaction(async (transaction) => {
    // Deactivate previous active plans before saving the new AI plan.
    await WorkoutPlan.update(
      { isActive: false },
      {
        where: {
          userId,
          isActive: true,
        },
        transaction,
      }
    );

    const workoutPlan = await WorkoutPlan.create(
      {
        userId,
        name: `FitGenius AI - ${result.goal.type}`,
        description: result.goal.description,
        goalType: result.goal.type,
        difficulty: result.recommendation.difficulty,
        durationWeeks: result.recommendation.durationWeeks,
        daysPerWeek: result.recommendation.daysPerWeek,
        isActive: true,
      },
      { transaction }
    );

    const exerciseRecords = result.recommendation.weeklySchedule.flatMap(
      (day) =>
        day.exercises.map((exercise) => ({
          workoutPlanId: workoutPlan.id,
          name: exercise.name,
          description: `AI recommended ${exercise.muscleGroup} exercise`,
          muscleGroup: exercise.muscleGroup,
          sets: exercise.sets,
          reps: exercise.reps,
          restSeconds: exercise.restSeconds,
          dayNumber: day.dayNumber,
          sortOrder: exercise.sortOrder,
        }))
    );

    const exercises = await Exercise.bulkCreate(exerciseRecords, {
      transaction,
    });

    return {
      workoutPlan,
      exercises,
    };
  });
};
