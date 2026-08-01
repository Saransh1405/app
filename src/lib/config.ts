/** API base URL — set EXPO_PUBLIC_API_URL in `.env` (use your machine LAN IP on a physical device). */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8080/api/v1';

export const isApiConfigured = Boolean(API_URL);
