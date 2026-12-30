'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AuthUser } from '@/lib/auth';
import { fetchCurrentUser, logoutAccount } from '@/services/authService';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const current = await fetchCurrentUser();
    setUser(current);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await logoutAccount();
    setUser(null);
  }, []);

  return { user, loading, refresh, logout };
}
