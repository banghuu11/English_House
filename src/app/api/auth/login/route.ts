import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { setSessionCookie, verifyPassword, type AuthUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Vui lòng nhập đầy đủ email và mật khẩu.' }, { status: 400 });
    }

    if (!prisma) {
      return NextResponse.json(
        {
          error:
            'Chưa cấu hình PostgreSQL (DATABASE_URL). Hãy chạy docker compose up -d và npm run db:push để đăng nhập.'
        },
        { status: 503 }
      );
    }

    const record = await prisma.userProfile.findUnique({ where: { email } });
    if (!record || !verifyPassword(password, record.passwordHash)) {
      return NextResponse.json({ error: 'Email hoặc mật khẩu không chính xác.' }, { status: 401 });
    }

    const user: AuthUser = {
      id: record.id,
      email: record.email,
      displayName: record.displayName,
      targetScore: record.targetScore
    };

    await setSessionCookie(user);
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error('[API POST /api/auth/login]', error);
    return NextResponse.json({ error: 'Không thể đăng nhập lúc này. Vui lòng thử lại.' }, { status: 500 });
  }
}
