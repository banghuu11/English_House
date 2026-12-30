import type { AuthUser } from '@/lib/auth';

export interface AuthResponse {
  user?: AuthUser | null;
  error?: string;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as { user?: AuthUser | null };
    return json.user ?? null;
  } catch {
    return null;
  }
}

export async function loginAccount(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return (await res.json()) as AuthResponse;
}

export async function registerAccount(payload: {
  displayName: string;
  email: string;
  password: string;
  targetScore: number;
}): Promise<AuthResponse> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return (await res.json()) as AuthResponse;
}

export async function logoutAccount(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' });
}
