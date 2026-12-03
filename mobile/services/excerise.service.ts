
import api from './api';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'core'
  | 'full_body';

export interface CreateExercisePayload {
  name: string;
  description?: string | null;
  muscleGroup?: MuscleGroup;
  sets?: number;
  reps?: number;
  restSeconds?: number;
  dayNumber?: number;
  sortOrder?: number;
}

export interface UpdateExercisePayload {
  name?: string;
  description?: string | null;
  muscleGroup?: MuscleGroup;
  sets?: number;
  reps?: number;
  restSeconds?: number;
  dayNumber?: number;
  sortOrder?: number;
}

export const exerciseService = {
  async getExercises(workoutPlanId: string) {
    const response = await api.get(
      `/workouts/${workoutPlanId}/exercises`
    );
    return response.data;
  },

  async createExercise(
    workoutPlanId: string,
    payload: CreateExercisePayload
  ) {
    const response = await api.post(
      `/workouts/${workoutPlanId}/exercises`,
      payload
    );
    return response.data;
  },

  async getExercise(
    workoutPlanId: string,
    exerciseId: string
  ) {
    const response = await api.get(
      `/workouts/${workoutPlanId}/exercises/${exerciseId}`
    );
    return response.data;
  },

  async updateExercise(
    workoutPlanId: string,
    exerciseId: string,
    payload: UpdateExercisePayload
  ) {
    const response = await api.patch(
      `/workouts/${workoutPlanId}/exercises/${exerciseId}`,
      payload
    );
    return response.data;
  },

  async deleteExercise(
    workoutPlanId: string,
    exerciseId: string
  ) {
    const response = await api.delete(
      `/workouts/${workoutPlanId}/exercises/${exerciseId}`
    );
    return response.data;
  },
};

export default exerciseService;
