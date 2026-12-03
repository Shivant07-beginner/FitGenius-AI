const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'http://10.121.115.222:5000/api/v1';

const API_TIMEOUT = 20000;

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  TIMEOUT: API_TIMEOUT,
};
