'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CozySpinner } from '@/components/ui/CozyLoading';
import { loginAccount } from '@/services/authService';
import { WorldBackground } from '@/components/world/WorldBackground';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await loginAccount(email, password);
      if (res.error) {
        setError(res.error);
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <WorldBackground mode="idle" timeOfDay="morning" />
      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-[#18181b] shadow-sm transition-colors hover:bg-[#eef0f3]">
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại học ngay
          </Link>
          <Badge>ENGLISH HOUSE</Badge>
        </div>

        <Card className="backdrop-blur-md">
          <CardHeader className="space-y-1.5">
            <CardTitle className="text-2xl">Đăng nhập</CardTitle>
            <CardDescription>
              Đồng bộ tiến độ từ vựng, điểm Part 5/Part 2 và Sổ Tay Lỗi Sai.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email" className="mono-label block">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ban@example.com"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="mono-label block">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu..."
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--text)]"
                    aria-label="Hiện/ẩn mật khẩu"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-600">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full mt-2" size="lg" disabled={submitting}>
                {submitting ? <CozySpinner /> : <LogIn className="h-4 w-4" />}
                {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--muted)]">
              Chưa có tài khoản?{' '}
              <Link href="/register" className="font-bold text-[var(--accent)] hover:underline">
                Đăng ký miễn phí →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
