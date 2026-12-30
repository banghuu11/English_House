import type { UserProgress, MistakeItem } from '@/types/toeic';
import { VOCAB_DATA } from '@/data/vocab';

export const STORAGE_KEY = 'english_house_toeic450_v1';
export const THEME_KEY = 'english_house_theme_v1';
export const MECH_KEY = 'english_house_mech_v1';
export const SIDEBAR_KEY = 'english_house_sidebar_v1';

export const DAILY_QUOTES = [
  '450 TOEIC không cần thông minh, chỉ cần lì đòn và đúng trọng tâm.',
  'Tắt thông báo đi. 25 phút tập trung hơn 3 tiếng học hời hợt.',
  'Part 5 ăn điểm bằng công thức từ loại. Part 2 ăn điểm bằng từ để hỏi Wh-.',
  'Mỗi lỗi sai ghi vào Sổ Tay là một lần né bẫy trong phòng thi.',
  'Đừng đợi có hứng mới học. Bật âm thanh nền lên và cày 10 từ ngay.'
];

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultProgress(): UserProgress {
  const today = todayStr();
  return {
    xp: 0,
    streak: 1,
    lastActiveDate: today,
    masteredVocab: [],
    p5Answered: 0,
    p5Correct: 0,
    p2Answered: 0,
    p2Correct: 0,
    dictationDone: 0,
    mistakes: [],
    daily: { date: today, vocab: 0, p5: 0, p2: 0, dictation: 0, boss: 0 }
  };
}

export function loadProgress(): UserProgress {
  const fallback = createDefaultProgress();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: UserProgress = { ...fallback, ...JSON.parse(raw) };
    const today = todayStr();
    if (!parsed.daily || parsed.daily.date !== today) {
      const prevDate = parsed.lastActiveDate;
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (prevDate === yesterday) parsed.streak = (parsed.streak || 0) + 1;
      else if (prevDate !== today) parsed.streak = 1;
      parsed.lastActiveDate = today;
      parsed.daily = { date: today, vocab: 0, p5: 0, p2: 0, dictation: 0, boss: 0 };
    }
    if (typeof parsed.daily.dictation !== 'number') parsed.daily.dictation = 0;
    return parsed;
  } catch {
    return fallback;
  }
}

export function saveProgress(state: UserProgress): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function calcEstimatedScore(state: UserProgress): number {
  const vocabRatio = state.masteredVocab.length / VOCAB_DATA.length;
  const p5Acc = state.p5Answered ? state.p5Correct / state.p5Answered : 0;
  const p2Acc = state.p2Answered ? state.p2Correct / state.p2Answered : 0;
  const p5Volume = Math.min(state.p5Answered / 45, 1);
  const p2Volume = Math.min(state.p2Answered / 25, 1);
  const score = Math.round(220 + vocabRatio * 100 + p5Acc * p5Volume * 100 + p2Acc * p2Volume * 80);
  return Math.min(score, 550);
}

export function getRank(score: number): string {
  if (score >= 450) return 'CHINH PHỤC 450+';
  if (score >= 380) return 'SÁT THỦ PART 5';
  if (score >= 300) return 'CHIẾN BINH';
  return 'TÂN BINH';
}

export function addMistakeUnique(list: MistakeItem[], item: MistakeItem): MistakeItem[] {
  if (list.some(m => m.id === item.id)) return list;
  const next = [item, ...list];
  return next.slice(0, 30);
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
