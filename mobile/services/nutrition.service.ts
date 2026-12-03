
import api from './api';

export const nutritionService = {
  // Nutrition calculation
  async calculateNutrition(payload: Record<string, unknown>) {
    const response = await api.post('/nutrition/calculate', payload);
    return response.data;
  },

  // Nutrition plans
  async getNutritionPlans() {
    const response = await api.get('/nutrition/plans');
    return response.data;
  },

  async createNutritionPlan(payload: Record<string, unknown>) {
    const response = await api.post('/nutrition/plans', payload);
    return response.data;
  },

  async deleteNutritionPlan(planId: string) {
    const response = await api.delete(`/nutrition/plans/${planId}`);
    return response.data;
  },

  // Meal tracking
  async getNutritionEntries(params?: Record<string, unknown>) {
    const response = await api.get('/nutrition/tracking/entries', {
      params,
    });
    return response.data;
  },

  async createNutritionEntry(payload: Record<string, unknown>) {
    const response = await api.post(
      '/nutrition/tracking/entries',
      payload
    );
    return response.data;
  },

  async updateNutritionEntry(
    entryId: string,
    payload: Record<string, unknown>
  ) {
    const response = await api.patch(
      `/nutrition/tracking/entries/${entryId}`,
      payload
    );
    return response.data;
  },

  async deleteNutritionEntry(entryId: string) {
    const response = await api.delete(
      `/nutrition/tracking/entries/${entryId}`
    );
    return response.data;
  },

  async getNutritionSummary(params?: Record<string, unknown>) {
    const response = await api.get('/nutrition/tracking/summary', {
      params,
    });
    return response.data;
  },

  // AI Food Recognition
  
 async recognizeFood(
  imageUri: string,
  mimeType = 'image/jpeg'
) {
  const formData = new FormData();

  formData.append('image', {
    uri: imageUri,
    name: 'food-image.jpg',
    type: mimeType,
  } as any);

  const response = await api.post(
    '/nutrition/recognize-food',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
},

  // Food Recognition History
  async getFoodRecognitionHistory(params?: Record<string, unknown>) {
    const response = await api.get(
      '/nutrition/food-recognition-history',
      { params }
    );
    return response.data;
  },

  async saveFoodRecognition(payload: Record<string, unknown>) {
    const response = await api.post(
      '/nutrition/food-recognition-history',
      payload
    );
    return response.data;
  },

  async getFoodRecognitionById(historyId: string) {
    const response = await api.get(
      `/nutrition/food-recognition-history/${historyId}`
    );
    return response.data;
  },

  async deleteFoodRecognition(historyId: string) {
    const response = await api.delete(
      `/nutrition/food-recognition-history/${historyId}`
    );
    return response.data;
  },

  async deleteAllFoodRecognitionHistory() {
    const response = await api.delete(
      '/nutrition/food-recognition-history/bulk'
    );
    return response.data;
  },
};
