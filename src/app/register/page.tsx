'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CozySpinner } from '@/components/ui/CozyLoading';
import { registerAccount } from '@/services/authService';
import { WorldBackground } from '@/components/world/WorldBackground';

const TARGETS = [450, 600, 750];

export default function RegisterPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [targetScore, setTargetScore] = useState(450);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (displayName.trim().length < 2) {
      setError('Họ tên phải có ít nhất 2 ký tự.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPw) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerAccount({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
        targetScore
      });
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
            <CardTitle className="text-2xl">Tạo tài khoản mới</CardTitle>
            <CardDescription>
              Lưu vĩnh viễn chuỗi Streak, XP và lịch sử học TOEIC của bạn.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="displayName" className="mono-label block">
                  Họ và tên
                </label>
                <Input
                  id="displayName"
                  type="text"
                  required
                  autoFocus
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Nguyễn Hữu Bằng"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="regEmail" className="mono-label block">
                  Email
                </label>
                <Input
                  id="regEmail"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ban@example.com"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="regPw" className="mono-label block">
                  Mật khẩu (tối thiểu 6 ký tự)
                </label>
                <div className="relative">
                  <Input
                    id="regPw"
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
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

              <div className="space-y-1.5">
                <label htmlFor="regConfirmPw" className="mono-label block">
                  Xác nhận mật khẩu
                </label>
                <Input
                  id="regConfirmPw"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={confirmPw}
                  onChange={e => setConfirmPw(e.target.value)}
                  placeholder="Nhập lại mật khẩu..."
                />
              </div>

              <div className="space-y-1.5">
                <span className="mono-label block">Mục tiêu điểm TOEIC</span>
                <div className="grid grid-cols-3 gap-2">
                  {TARGETS.map(score => (
                    <Button
                      key={score}
                      type="button"
                      size="sm"
                      variant={targetScore === score ? 'default' : 'outline'}
                      onClick={() => setTargetScore(score)}
                    >
                      {score}+ TOEIC
                    </Button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-600">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full mt-2" size="lg" disabled={submitting}>
                {submitting ? <CozySpinner /> : <UserPlus className="h-4 w-4" />}
                {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký ngay'}
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--muted)]">
              Đã có tài khoản?{' '}
              <Link href="/login" className="font-bold text-[var(--accent)] hover:underline">
                Đăng nhập →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
