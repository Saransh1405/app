/** API base URL — set EXPO_PUBLIC_API_URL in `.env`. */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'https://pg-backend-pyju.onrender.com/api/v1';

export const isApiConfigured = Boolean(API_URL);
