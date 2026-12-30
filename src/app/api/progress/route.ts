import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { createDefaultProgress, todayStr } from '@/lib/storage';
import type { UserProgress } from '@/types/toeic';

export async function GET() {
  if (!prisma) {
    return NextResponse.json({ persisted: false, data: null }, { status: 200 });
  }

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ persisted: false, data: null }, { status: 200 });
  }

  try {
    const today = todayStr();
    const user = await prisma.userProfile.findUnique({
      where: { id: sessionUser.id },
      include: {
        masteredVocab: { select: { vocabId: true } },
        mistakes: { orderBy: { createdAt: 'desc' }, take: 30 },
        dailyLogs: { where: { date: today }, take: 1 }
      }
    });

    if (!user) {
      return NextResponse.json({ persisted: false, data: null }, { status: 200 });
    }

    const dailyLog = user.dailyLogs[0];
    const payload: UserProgress = {
      xp: user.xp,
      streak: user.streak,
      lastActiveDate: user.lastActiveDate || today,
      masteredVocab: user.masteredVocab.map(v => v.vocabId),
      p5Answered: user.p5Answered,
      p5Correct: user.p5Correct,
      p2Answered: user.p2Answered,
      p2Correct: user.p2Correct,
      dictationDone: user.dictationDone,
      mistakes: user.mistakes.map(m => ({
        id: m.questionId,
        question: m.question,
        correctText: m.correctText,
        hack: m.hack
      })),
      daily: dailyLog
        ? {
            date: dailyLog.date,
            vocab: dailyLog.vocab,
            p5: dailyLog.p5,
            p2: dailyLog.p2,
            dictation: dailyLog.dictation,
            boss: dailyLog.boss
          }
        : { date: today, vocab: 0, p5: 0, p2: 0, dictation: 0, boss: 0 }
    };

    return NextResponse.json({ persisted: true, data: payload }, { status: 200 });
  } catch (error) {
    console.error('[API GET /api/progress]', error);
    return NextResponse.json({ persisted: false, data: null }, { status: 200 });
  }
}

export async function PUT(request: NextRequest) {
  if (!prisma) {
    return NextResponse.json({ persisted: false }, { status: 200 });
  }

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ persisted: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as UserProgress;
    const today = body.daily?.date || todayStr();

    await prisma.$transaction(async tx => {
      await tx.userProfile.update({
        where: { id: sessionUser.id },
        data: {
          xp: body.xp,
          streak: body.streak,
          lastActiveDate: body.lastActiveDate || today,
          p5Answered: body.p5Answered,
          p5Correct: body.p5Correct,
          p2Answered: body.p2Answered,
          p2Correct: body.p2Correct,
          dictationDone: body.dictationDone || 0
        }
      });

      await tx.dailyLog.upsert({
        where: { userId_date: { userId: sessionUser.id, date: today } },
        create: {
          userId: sessionUser.id,
          date: today,
          vocab: body.daily?.vocab ?? 0,
          p5: body.daily?.p5 ?? 0,
          p2: body.daily?.p2 ?? 0,
          dictation: body.daily?.dictation ?? 0,
          boss: body.daily?.boss ?? 0
        },
        update: {
          vocab: body.daily?.vocab ?? 0,
          p5: body.daily?.p5 ?? 0,
          p2: body.daily?.p2 ?? 0,
          dictation: body.daily?.dictation ?? 0,
          boss: body.daily?.boss ?? 0
        }
      });

      if (Array.isArray(body.masteredVocab)) {
        await tx.vocabMastery.deleteMany({
          where: {
            userId: sessionUser.id,
            vocabId: { notIn: body.masteredVocab }
          }
        });
        if (body.masteredVocab.length > 0) {
          await tx.vocabMastery.createMany({
            data: body.masteredVocab.map(vocabId => ({
              userId: sessionUser.id,
              vocabId
            })),
            skipDuplicates: true
          });
        }
      }

      if (Array.isArray(body.mistakes)) {
        const keepIds = body.mistakes.map(m => m.id);
        await tx.mistakeRecord.deleteMany({
          where: {
            userId: sessionUser.id,
            questionId: { notIn: keepIds }
          }
        });
        for (const m of body.mistakes.slice(0, 30)) {
          await tx.mistakeRecord.upsert({
            where: { userId_questionId: { userId: sessionUser.id, questionId: m.id } },
            create: {
              userId: sessionUser.id,
              questionId: m.id,
              question: m.question,
              correctText: m.correctText,
              hack: m.hack
            },
            update: {
              question: m.question,
              correctText: m.correctText,
              hack: m.hack
            }
          });
        }
      }
    });

    return NextResponse.json({ persisted: true }, { status: 200 });
  } catch (error) {
    console.error('[API PUT /api/progress]', error);
    return NextResponse.json({ persisted: false }, { status: 200 });
  }
}

export async function DELETE() {
  if (!prisma) {
    return NextResponse.json({ persisted: false, data: createDefaultProgress() }, { status: 200 });
  }
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ persisted: false, data: createDefaultProgress() }, { status: 200 });
  }
  try {
    const today = todayStr();
    await prisma.$transaction([
      prisma.vocabMastery.deleteMany({ where: { userId: sessionUser.id } }),
      prisma.mistakeRecord.deleteMany({ where: { userId: sessionUser.id } }),
      prisma.dailyLog.deleteMany({ where: { userId: sessionUser.id } }),
      prisma.userProfile.update({
        where: { id: sessionUser.id },
        data: {
          xp: 0,
          streak: 1,
          lastActiveDate: today,
          p5Answered: 0,
          p5Correct: 0,
          p2Answered: 0,
          p2Correct: 0,
          dictationDone: 0
        }
      })
    ]);
    return NextResponse.json({ persisted: true, data: createDefaultProgress() }, { status: 200 });
  } catch (error) {
    console.error('[API DELETE /api/progress]', error);
    return NextResponse.json({ persisted: false, data: createDefaultProgress() }, { status: 200 });
  }
}
