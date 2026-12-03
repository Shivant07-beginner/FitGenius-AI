
import { getWorkoutAnalytics } from "./analytics.service";
import { getProgressSummary } from "./progress.service";

export const getFitnessDashboard = async (userId: string) => {
  // Fetch workout analytics
  const workoutAnalytics = await getWorkoutAnalytics(userId);

  // Body progress may not exist for a new user
  let bodyProgress = null;

  try {
    bodyProgress = await getProgressSummary(userId);
  } catch (error) {
    const statusCode = (error as { statusCode?: number }).statusCode;

    if (statusCode !== 404) {
      throw error;
    }
  }

  return {
    overview: workoutAnalytics.overview,

    activity: {
      weekly: workoutAnalytics.weeklyActivity,
      monthly: workoutAnalytics.monthlyActivity,
    },

    personalRecords: workoutAnalytics.personalRecords,

    recentWorkouts: workoutAnalytics.recentSessions,

    bodyProgress,
  };
};
