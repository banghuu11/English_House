export type TabId =
  | 'dashboard'
  | 'vocab'
  | 'part5'
  | 'part2'
  | 'dictation'
  | 'boss'
  | 'library';

export type ThemeKey = 'cyber' | 'samurai' | 'matrix' | 'synthwave';

export type AmbientModeId = 'off' | 'brown' | 'rain' | 'space' | 'alpha' | 'fire';

export interface VocabItem {
  id: string;
  topic: string;
  word: string;
  ipa: string;
  type: string;
  meaning: string;
  example: string;
  viExample: string;
}

export interface GrammarQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  answer: number;
  hack: string;
}

export interface ListeningQuestion {
  id: string;
  type: string;
  question: string;
  options: string[];
  answer: number;
  viQuestion: string;
  viOptions: string[];
  tip: string;
}

export interface CheatSheetItem {
  k: string;
  v: string;
}

export interface CheatSheetSection {
  id: string;
  filter: string;
  tag: string;
  title: string;
  items: CheatSheetItem[];
}

export interface MistakeItem {
  id: string;
  question: string;
  correctText: string;
  hack: string;
}

export interface DailyProgress {
  date: string;
  vocab: number;
  p5: number;
  p2: number;
  dictation: number;
  boss: number;
}

export interface UserProgress {
  xp: number;
  streak: number;
  lastActiveDate: string;
  masteredVocab: string[];
  p5Answered: number;
  p5Correct: number;
  p2Answered: number;
  p2Correct: number;
  dictationDone: number;
  mistakes: MistakeItem[];
  daily: DailyProgress;
}
