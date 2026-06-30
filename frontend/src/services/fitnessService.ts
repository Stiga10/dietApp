import api from './api';

export const fitnessService = {
  addWorkout(data: { sportType: string; duration: number }) {
    return api.post('/fitness/workout', data);
  },

  getTodayWorkout() {
    return api.get('/fitness/today');
  },

  removeActivity(index: number) {
    return api.delete(`/fitness/activity/${index}`);
  },

  getSupportedSports() {
    return api.get('/fitness/sports');
  },

  getTodaySummary() {
    return api.get('/summary/today');
  },

  getSummaryHistory() {
    return api.get('/summary/history');
  },

  logWeight(weight: number) {
    return api.post('/summary/weight', { weight });
  },

  getWeightHistory() {
    return api.get('/summary/weight');
  },
};
