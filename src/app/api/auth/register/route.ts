import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, setSessionCookie, type AuthUser } from '@/lib/auth';
import { todayStr } from '@/lib/storage';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      displayName?: string;
      email?: string;
      password?: string;
      targetScore?: number;
    };

    const displayName = (body.displayName || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const targetScore = Number(body.targetScore) || 450;

    if (displayName.length < 2) {
      return NextResponse.json({ error: 'Họ tên phải có ít nhất 2 ký tự.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Email không hợp lệ.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Mật khẩu phải có ít nhất 6 ký tự.' }, { status: 400 });
    }

    if (!prisma) {
      return NextResponse.json(
        {
          error:
            'Chưa cấu hình PostgreSQL (DATABASE_URL). Hãy chạy docker compose up -d và npm run db:push để kích hoạt đăng ký tài khoản.'
        },
        { status: 503 }
      );
    }

    const existing = await prisma.userProfile.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email này đã được đăng ký.' }, { status: 409 });
    }

    const created = await prisma.userProfile.create({
      data: {
        email,
        passwordHash: hashPassword(password),
        displayName,
        targetScore: [450, 600, 750].includes(targetScore) ? targetScore : 450,
        lastActiveDate: todayStr()
      }
    });

    const user: AuthUser = {
      id: created.id,
      email: created.email,
      displayName: created.displayName,
      targetScore: created.targetScore
    };

    await setSessionCookie(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error('[API POST /api/auth/register]', error);
    return NextResponse.json({ error: 'Không thể đăng ký lúc này. Vui lòng thử lại.' }, { status: 500 });
  }
}
