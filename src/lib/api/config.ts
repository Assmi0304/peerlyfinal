/**
 * Peerly API Configuration
 * Uses VITE_API_BASE_URL to toggle between mock sessionStorage repositories
 * and a REST backend without modifying UI components or hooks.
 */

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL;
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\/+$/, '');
}

export function isRemoteApiEnabled(): boolean {
  return getApiBaseUrl().length > 0;
}

export const API_CONFIG = {
  get baseUrl(): string {
    return getApiBaseUrl();
  },
  get enabled(): boolean {
    return isRemoteApiEnabled();
  },
  defaultTimeoutMs: 12000,
} as const;
