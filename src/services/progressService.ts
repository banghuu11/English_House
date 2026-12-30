import type { UserProgress } from '@/types/toeic';

export interface ProgressSyncResult {
  persisted: boolean;
  data?: UserProgress | null;
}

export async function fetchServerProgress(): Promise<ProgressSyncResult> {
  try {
    const res = await fetch('/api/progress', { cache: 'no-store' });
    if (!res.ok) return { persisted: false, data: null };
    return (await res.json()) as ProgressSyncResult;
  } catch {
    return { persisted: false, data: null };
  }
}

export async function syncServerProgress(progress: UserProgress): Promise<boolean> {
  try {
    const res = await fetch('/api/progress', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(progress)
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { persisted?: boolean };
    return Boolean(json.persisted);
  } catch {
    return false;
  }
}

export async function resetServerProgress(): Promise<void> {
  try {
    await fetch('/api/progress', { method: 'DELETE' });
  } catch {
    // fallback handled locally
  }
}
