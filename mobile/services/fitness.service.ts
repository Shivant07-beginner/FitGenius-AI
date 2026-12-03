import api from './api';

export interface FitnessOverview {
  totalWorkouts: number;
  completedWorkouts: number;
  inProgressWorkouts: number;
  cancelledWorkouts: number;
  totalSets: number;
  totalReps: number;
  totalVolumeKg: number;
  totalDurationSeconds: number;
  averageDurationSeconds: number;
}

export interface ActivityDay {
  date: string;
  workouts: number;
}

export interface ActivityMonth {
  month: string;
  workouts: number;
}

export interface RecentWorkout {
  id: string;
  status: 'in_progress' | 'completed' | 'cancelled' | string;
  startedAt: string;
  durationSeconds: number | null;
  exerciseCount: number;
}

export interface PersonalRecord {
  exerciseName: string;
  maxWeightKg: number;
  maxReps: number;
  bestSetVolumeKg: number;
  totalSets: number;
  totalVolumeKg: number;
}

export interface FitnessDashboard {
  overview: FitnessOverview;
  activity: {
    weekly: ActivityDay[];
    monthly: ActivityMonth[];
  };
  personalRecords: PersonalRecord[];
  recentWorkouts: RecentWorkout[];
  bodyProgress: unknown;
}

export interface FitnessAnalytics {
  overview: FitnessOverview;
  weeklyActivity: ActivityDay[];
  monthlyActivity: ActivityMonth[];
  personalRecords: PersonalRecord[];
  recentSessions: RecentWorkout[];
}

export const fitnessService = {
  async getDashboard(): Promise<FitnessDashboard> {
    const response = await api.get<{ data: FitnessDashboard }>('/fitness/dashboard');
    return response.data.data;
  },

  async getAnalytics(): Promise<FitnessAnalytics> {
    const response = await api.get<{ data: FitnessAnalytics }>('/fitness/analytics');
    return response.data.data;
  },

  async getRecovery() {
    const response = await api.get('/fitness/recovery');
    return response.data;
  },

  async getGoals() {
    const response = await api.get('/fitness/goals');
    return response.data;
  },

  async getMeasurements() {
    const response = await api.get('/fitness/measurements');
    return response.data;
  },

  async getRecommendations() {
    const response = await api.get('/fitness/recommendations');
    return response.data;
  },
};
