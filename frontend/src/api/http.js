/** Error thrown for any failed API call. `details` holds per-field messages from the server. */
export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details ?? {};
  }
}

/**
 * Small wrapper around fetch for the Express REST API.
 * Paths are relative to /api, so the same code works with the Vite dev proxy
 * and with the production build served by Express.
 */
export async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Make sure it is running and try again.', 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (HTTP ${response.status})`, response.status, data?.details);
  }
  return data;
}
