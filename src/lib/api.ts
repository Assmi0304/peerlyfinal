/** Talking to the Peerly server. The login token lives ONLY in this variable (memory), never in
 * localStorage or sessionStorage, so a script injected into the page cannot read it from storage.
 * Trade-off: refreshing the page means logging in again. */

let token: string | null = null;

export function setToken(value: string | null): void {
  token = value;
}

export function hasToken(): boolean {
  return token !== null;
}

/** The server address, or undefined for the offline demo. Read at call time so tests can change it. */
export function apiBase(): string | undefined {
  const base = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return base ? base.replace(/\/$/, '') : undefined;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

export async function apiFetch<T>(path: string, { method = 'GET', body }: Options = {}): Promise<T> {
  const base = apiBase();
  if (!base) throw new ApiError(0, 'The Peerly server is not connected (offline demo).');

  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${base}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Cannot reach the Peerly server. Check your connection and try again.');
  }

  if (!res.ok) {
    let message = 'The Peerly server had a problem. Please try again.';
    try {
      const data = (await res.json()) as { detail?: unknown };
      if (typeof data.detail === 'string') message = data.detail;
    } catch {
      // keep the generic message
    }
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as T;
}
