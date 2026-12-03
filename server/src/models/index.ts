
import { User } from "./User";
import { RefreshToken } from "./RefreshToken";
import { FitnessGoal } from "./FitnessGoal";
import { BodyMeasurement } from "./BodyMeasurement";
import { WorkoutPlan } from "./WorkoutPlan";
import { NutritionPlan } from "./NutritionPlan";
import Exercise from "./Exercise";
import { WorkoutSession } from "./WorkoutSession";
import { SessionExercise } from "./SessionExercise";
import { SetLog } from "./SetLog";
import { NutritionEntry } from "./NutritionEntry";
import { FoodRecognitionHistory } from "./FoodRecognitionHistory";
import { AICoachConversation } from "./AICoachConversation";

// User -> RefreshToken
User.hasMany(RefreshToken, {
  foreignKey: "userId",
  as: "refreshTokens",
  onDelete: "CASCADE",
});

RefreshToken.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User -> FitnessGoal
User.hasMany(FitnessGoal, {
  foreignKey: "userId",
  as: "fitnessGoals",
  onDelete: "CASCADE",
});

FitnessGoal.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User -> BodyMeasurement
User.hasMany(BodyMeasurement, {
  foreignKey: "userId",
  as: "bodyMeasurements",
  onDelete: "CASCADE",
});

BodyMeasurement.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User -> WorkoutPlan
User.hasMany(WorkoutPlan, {
  foreignKey: "userId",
  as: "workoutPlans",
  onDelete: "CASCADE",
});

WorkoutPlan.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User -> NutritionPlan
User.hasMany(NutritionPlan, {
  foreignKey: "userId",
  as: "nutritionPlans",
  onDelete: "CASCADE",
});

NutritionPlan.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// WorkoutPlan -> Exercise
WorkoutPlan.hasMany(Exercise, {
  foreignKey: "workoutPlanId",
  as: "exercises",
  onDelete: "CASCADE",
});

Exercise.belongsTo(WorkoutPlan, {
  foreignKey: "workoutPlanId",
  as: "workoutPlan",
});

// User -> WorkoutSession
User.hasMany(WorkoutSession, {
  foreignKey: "userId",
  as: "workoutSessions",
  onDelete: "CASCADE",
});

WorkoutSession.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// WorkoutPlan -> WorkoutSession
WorkoutPlan.hasMany(WorkoutSession, {
  foreignKey: "workoutPlanId",
  as: "sessions",
  onDelete: "RESTRICT",
});

WorkoutSession.belongsTo(WorkoutPlan, {
  foreignKey: "workoutPlanId",
  as: "workoutPlan",
});

// WorkoutSession -> SessionExercise
WorkoutSession.hasMany(SessionExercise, {
  foreignKey: "sessionId",
  as: "exercises",
  onDelete: "CASCADE",
});

SessionExercise.belongsTo(WorkoutSession, {
  foreignKey: "sessionId",
  as: "session",
});

// Exercise -> SessionExercise
Exercise.hasMany(SessionExercise, {
  foreignKey: "exerciseId",
  as: "sessionHistory",
});

SessionExercise.belongsTo(Exercise, {
  foreignKey: "exerciseId",
  as: "originalExercise",
});

// SessionExercise -> SetLog
SessionExercise.hasMany(SetLog, {
  foreignKey: "sessionExerciseId",
  as: "sets",
  onDelete: "CASCADE",
});

SetLog.belongsTo(SessionExercise, {
  foreignKey: "sessionExerciseId",
  as: "sessionExercise",
});
User.hasMany(NutritionEntry, {
  foreignKey: "userId",
  as: "nutritionEntries",
});

NutritionEntry.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});
// User -> FoodRecognitionHistory
User.hasMany(FoodRecognitionHistory, {
  foreignKey: "userId",
  as: "foodRecognitionHistory",
  onDelete: "CASCADE",
});

FoodRecognitionHistory.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});
User.hasMany(AICoachConversation, {
  foreignKey: "userId",
  as: "aiCoachConversations",
  onDelete: "CASCADE",
});

AICoachConversation.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

export {
  User,
  RefreshToken,
  FitnessGoal,
  BodyMeasurement,
  WorkoutPlan,
  NutritionPlan,
  Exercise,
  WorkoutSession,
  SessionExercise,
  SetLog,
   NutritionEntry,
   FoodRecognitionHistory,
   AICoachConversation,
};
