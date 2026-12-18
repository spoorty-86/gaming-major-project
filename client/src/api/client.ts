const TOKEN_KEY = 'code2learn_token';
const PREVIEW_KEY = 'code2learn_preview_mode';

export function isPreviewModeEnabled(): boolean {
  const raw = localStorage.getItem(PREVIEW_KEY);
  return raw === null ? true : raw === 'true';
}

export function setPreviewModeEnabled(enabled: boolean): void {
  localStorage.setItem(PREVIEW_KEY, enabled ? 'true' : 'false');
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (isPreviewModeEnabled()) {
    headers['X-Preview-Mode'] = '1';
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}
