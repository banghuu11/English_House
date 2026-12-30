import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createDefaultProgress, todayStr } from '@/lib/storage';
import type { UserProgress } from '@/types/toeic';

const DEFAULT_USER_ID = 'default-user';

export async function GET() {
  if (!prisma) {
    return NextResponse.json({ persisted: false, data: null }, { status: 200 });
  }

  try {
    const today = todayStr();
    const user = await prisma.userProfile.upsert({
      where: { id: DEFAULT_USER_ID },
      update: {},
      create: {
        id: DEFAULT_USER_ID,
        lastActiveDate: today
      },
      include: {
        masteredVocab: { select: { vocabId: true } },
        mistakes: { orderBy: { createdAt: 'desc' }, take: 30 },
        dailyLogs: { where: { date: today }, take: 1 }
      }
    });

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
    return NextResponse.json(
      { persisted: false, error: 'Database unavailable, using local fallback' },
      { status: 200 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!prisma) {
    return NextResponse.json({ persisted: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as UserProgress;
    const today = body.daily?.date || todayStr();

    await prisma.$transaction(async tx => {
      await tx.userProfile.upsert({
        where: { id: DEFAULT_USER_ID },
        create: {
          id: DEFAULT_USER_ID,
          xp: body.xp,
          streak: body.streak,
          lastActiveDate: body.lastActiveDate || today,
          p5Answered: body.p5Answered,
          p5Correct: body.p5Correct,
          p2Answered: body.p2Answered,
          p2Correct: body.p2Correct,
          dictationDone: body.dictationDone || 0
        },
        update: {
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
        where: { userId_date: { userId: DEFAULT_USER_ID, date: today } },
        create: {
          userId: DEFAULT_USER_ID,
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
            userId: DEFAULT_USER_ID,
            vocabId: { notIn: body.masteredVocab }
          }
        });
        if (body.masteredVocab.length > 0) {
          await tx.vocabMastery.createMany({
            data: body.masteredVocab.map(vocabId => ({
              userId: DEFAULT_USER_ID,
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
            userId: DEFAULT_USER_ID,
            questionId: { notIn: keepIds }
          }
        });
        for (const m of body.mistakes.slice(0, 30)) {
          await tx.mistakeRecord.upsert({
            where: { userId_questionId: { userId: DEFAULT_USER_ID, questionId: m.id } },
            create: {
              userId: DEFAULT_USER_ID,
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
  try {
    await prisma.userProfile.deleteMany({ where: { id: DEFAULT_USER_ID } });
    return NextResponse.json({ persisted: true, data: createDefaultProgress() }, { status: 200 });
  } catch (error) {
    console.error('[API DELETE /api/progress]', error);
    return NextResponse.json({ persisted: false, data: createDefaultProgress() }, { status: 200 });
  }
}
