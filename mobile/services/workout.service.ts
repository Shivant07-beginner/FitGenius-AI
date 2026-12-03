import api from './api';

export interface CreateWorkoutPlanPayload {
  name: string;
  description?: string;
  goalType?: 'weight_loss' | 'muscle_gain' | 'maintain_weight' | 'improve_fitness';
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  durationWeeks?: number;
  daysPerWeek?: number;
}

export interface CreateExercisePayload {
  name: string;
  description?: string;
  muscleGroup?: 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'legs' | 'core' | 'full_body';
  sets?: number;
  reps?: number;
  restSeconds?: number;
  dayNumber?: number;
  sortOrder?: number;
}

export const workoutService = {
  async getWorkoutPlans() {
    const response = await api.get('/workouts');
    return response.data;
  },

  async createWorkoutPlan(payload: CreateWorkoutPlanPayload) {
    const response = await api.post('/workouts', payload);
    return response.data;
  },

  async getWorkoutPlan(workoutId: string) {
    const response = await api.get(`/workouts/${workoutId}`);
    return response.data;
  },

  async createExercise(workoutPlanId: string, payload: CreateExercisePayload) {
    const response = await api.post(`/workouts/${workoutPlanId}/exercises`, payload);
    return response.data;
  },

  async startWorkout(payload: { workoutPlanId: string; dayNumber?: number; notes?: string }) {
    const response = await api.post('/workout-sessions', payload);
    return response.data;
  },

  async getActiveWorkout() {
    const response = await api.get('/workout-sessions/active');
    return response.data;
  },

  async getWorkoutHistory() {
    const response = await api.get('/workout-sessions');
    return response.data;
  },

  async getWorkoutSession(sessionId: string) {
    const response = await api.get(`/workout-sessions/${sessionId}`);
    return response.data;
  },

  async logSet(
    sessionId: string,
    sessionExerciseId: string,
    payload: { setNumber: number; weightKg: number; reps: number; isCompleted: boolean }
  ) {
    const response = await api.post(
      `/workout-sessions/${sessionId}/exercises/${sessionExerciseId}/sets`,
      payload
    );
    return response.data;
  },

  async updateSet(
    sessionId: string,
    sessionExerciseId: string,
    setLogId: string,
    payload: { weightKg?: number; reps?: number; isCompleted?: boolean }
  ) {
    const response = await api.patch(
      `/workout-sessions/${sessionId}/exercises/${sessionExerciseId}/sets/${setLogId}`,
      payload
    );
    return response.data;
  },

  async deleteSet(sessionId: string, sessionExerciseId: string, setLogId: string) {
    const response = await api.delete(
      `/workout-sessions/${sessionId}/exercises/${sessionExerciseId}/sets/${setLogId}`
    );
    return response.data;
  },

  async completeWorkout(sessionId: string) {
    const response = await api.patch(`/workout-sessions/${sessionId}/complete`, {});
    return response.data;
  },
};
