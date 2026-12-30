import { VOCAB_DATA } from '@/data/vocab';

const VI_STOPWORDS = new Set([
  'su', 'viec', 'nguoi', 'cai', 'ban', 'cuoc', 'buoi', 'tien', 'giay', 'do',
  'lam', 'bi', 'duoc', 'co', 'cua', 'va', 'hoac', 'de', 'cho', 'trong', 'ngoai',
  'len', 'xuong', 'ra', 'vao', 'lai', 'di', 'den', 've', 'mot', 'cac', 'nhung',
  'se', 'da', 'dang', 'rat', 'nhieu', 'it', 'them', 'moi', 'cu'
]);

const VI_SYNONYM_GROUPS: string[][] = [
  ['han chot', 'den han', 'het han', 'thoi han', 'han cuoi', 'deadline', 'han'],
  ['lich trinh', 'len lich', 'thoi gian bieu', 'ke hoach', 'sap xep', 'lich'],
  ['nop', 'gui', 'de trinh', 'trinh'],
  ['dong nghiep', 'ban cung lam', 'nguoi lam cung'],
  ['giam sat', 'cap tren', 'quan ly', 'sep', 'truong phong'],
  ['tham du', 'tham gia', 'co mat', 'di du'],
  ['tri hoan', 'hoan', 'doi lich', 'cham tre', 'tre', 'cham'],
  ['hop dong', 'thoa thuan', 'cam ket', 'ky ket'],
  ['khach hang', 'khach', 'nguoi mua', 'nguoi tieu dung'],
  ['mua', 'mua sam', 'dat mua', 'giao dich mua'],
  ['giam gia', 'chiet khau', 'khuyen mai', 'uu dai', 'sale'],
  ['hoa don', 'bien lai', 'phieu thu', 'bill'],
  ['hoan tien', 'hoan tra', 'tra lai tien', 'boi thuong', 'den bu'],
  ['dat cho', 'dat truoc', 'dat phong', 'dat ve', 'booking'],
  ['ung vien', 'ung cu vien', 'nguoi nop don', 'nguoi xin viec'],
  ['tuyen dung', 'tuyen', 'thue'],
  ['nghi viec', 'tu chuc', 'thoi viec'],
  ['giao hang', 'van chuyen', 'chuyen phat', 'lo hang', 'ship'],
  ['nha kho', 'kho', 'ton kho', 'hang ton'],
  ['chinh sua', 'sua chua', 'sua', 'cai tao', 'bao tri', 'bao duong'],
  ['mien phi', 'free', 'khong mat phi', 'khong mat tien'],
  ['phe duyet', 'chap thuan', 'xac nhan', 'dong y', 'duyet'],
  ['thong bao', 'bao cho', 'bao cao'],
  ['kiem tra', 'thanh tra', 'danh gia', 'xem xet', 'kiem ke'],
  ['chi phi', 'khoan phi', 'tinh phi', 'phi', 'gia ca', 'gia'],
  ['loi nhuan', 'tien lai', 'lai', 'doanh thu'],
  ['thiet bi', 'trang thiet bi', 'may moc', 'dung cu'],
  ['co so vat chat', 'tien nghi', 'trang bi'],
  ['tuan thu', 'tuan theo', 'lam theo', 'chap hanh'],
  ['hop tac', 'cong tac', 'doi tac', 'phoi hop'],
  ['quang cao', 'quang ba', 'tiep thi', 'marketing'],
  ['ra mat', 'tung ra', 'khoi dong', 'phat hanh'],
  ['hang hoa', 'san pham', 'mat hang'],
  ['bao hanh', 'dam bao', 'cam doan'],
  ['giai quyet', 'xu ly', 'khac phuc']
];

export function normalizeVi(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

function getCoreTokens(normStr: string): string[] {
  const words = normStr.split(' ').filter(Boolean);
  const core = words.filter(w => !VI_STOPWORDS.has(w) && w.length >= 2);
  return core.length ? core : words;
}

export function isMeaningCorrect(userRaw: string, meaningStr: string): boolean {
  const userNorm = normalizeVi(userRaw);
  if (userNorm.length < 2) return false;

  const cleaned = meaningStr.replace(/\([^)]*\)/g, '');
  const variants = cleaned
    .split(/[,/;]/)
    .map(s => normalizeVi(s))
    .filter(Boolean);

  const userTokens = getCoreTokens(userNorm);

  for (const v of variants) {
    if (userNorm === v) return true;
    if (userNorm.length >= 3 && (v.includes(userNorm) || userNorm.includes(v))) return true;
    if (v.length >= 4 && editDistance(userNorm, v) <= 1) return true;

    const vTokens = getCoreTokens(v);
    let hits = 0;
    for (const ut of userTokens) {
      if (vTokens.some(vt => vt === ut || (ut.length >= 4 && vt.length >= 4 && editDistance(ut, vt) <= 1))) {
        hits++;
      }
    }
    const needed = vTokens.length <= 2 ? 1 : Math.ceil(vTokens.length * 0.5);
    if (hits >= needed) return true;
  }

  for (const group of VI_SYNONYM_GROUPS) {
    const meaningInGroup = variants.some(v => group.some(g => v.includes(g) || g.includes(v)));
    if (!meaningInGroup) continue;
    if (group.some(g => userNorm.includes(g) || g.includes(userNorm))) return true;
  }

  return false;
}

export function formatPosBadge(typeStr: string): { label: string; cls: string } {
  const t = (typeStr || '').trim().toLowerCase();
  if (t === 'n') return { label: 'DANH TỪ (n)', cls: 'pos-n' };
  if (t.includes('uncountable')) return { label: 'DANH TỪ KHÔNG ĐẾM ĐƯỢC (n)', cls: 'pos-n' };
  if (t === 'v') return { label: 'ĐỘNG TỪ (v)', cls: 'pos-v' };
  if (t === 'n/v') return { label: 'DANH TỪ / ĐỘNG TỪ (n/v)', cls: 'pos-n' };
  if (t === 'v/n') return { label: 'ĐỘNG TỪ / DANH TỪ (v/n)', cls: 'pos-v' };
  if (t === 'adj') return { label: 'TÍNH TỪ (adj)', cls: 'pos-adj' };
  if (t === 'adv') return { label: 'TRẠNG TỪ (adv)', cls: 'pos-adv' };
  if (t === 'phr v') return { label: 'CỤM ĐỘNG TỪ (phr v)', cls: 'pos-v' };
  if (t === 'phr') return { label: 'CỤM TỪ CỐ ĐỊNH (phr)', cls: 'pos-phr' };
  if (t === 'prep') return { label: 'GIỚI TỪ (prep)', cls: 'pos-prep' };
  return { label: typeStr.toUpperCase(), cls: 'pos-phr' };
}

// POS tagger for example sentence color-coding
const VOCAB_POS_MAP = new Map<string, string>();
VOCAB_DATA.forEach(v => {
  const base = v.word.toLowerCase();
  if (base.includes(' ')) return;
  const t = v.type.toLowerCase();
  let cls = 'pos-n';
  if (t.startsWith('v')) cls = 'pos-v';
  else if (t === 'adj') cls = 'pos-adj';
  else if (t === 'adv') cls = 'pos-adv';
  else if (t === 'prep') cls = 'pos-prep';
  VOCAB_POS_MAP.set(base, cls);
  VOCAB_POS_MAP.set(base + 's', cls);
  VOCAB_POS_MAP.set(base + 'es', cls);
  if (cls === 'pos-v') {
    VOCAB_POS_MAP.set(base + 'ed', 'pos-v');
    VOCAB_POS_MAP.set(base + 'd', 'pos-v');
    VOCAB_POS_MAP.set(base + 'ing', 'pos-v');
  }
});

const POS_DETS = new Set(['a', 'an', 'the', 'all', 'every', 'each', 'some', 'any', 'both', 'many', 'much', 'several', 'this', 'that', 'these', 'those', 'my', 'our', 'your', 'his', 'her', 'its', 'their', 'no', 'more', 'most', 'other', 'another', 'two', 'three', 'four', 'five', 'ten', 'twenty', 'fifty']);
const POS_PRONS = new Set(['i', 'we', 'you', 'he', 'she', 'it', 'they', 'me', 'us', 'him', 'them', 'who', 'which', 'everyone', 'someone', 'anyone', 'myself', 'himself', 'herself', 'ourselves', 'themselves']);
const POS_AUX = new Set(['is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'will', 'would', 'can', 'could', 'must', 'should', 'may', 'might', 'have', 'has', 'had', 'do', 'does', 'did']);
const POS_PREPS = new Set(['in', 'on', 'at', 'by', 'for', 'to', 'of', 'with', 'from', 'into', 'onto', 'under', 'over', 'near', 'across', 'along', 'around', 'during', 'before', 'after', 'until', 'within', 'without', 'through', 'between', 'among', 'against', 'upon', 'off', 'out', 'up', 'down', 'about', 'than', 'as']);
const POS_CONJS = new Set(['and', 'or', 'but', 'so', 'because', 'although', 'while', 'if', 'unless', 'when', 'where', 'that']);
const POS_ADVS = new Set(['not', 'very', 'too', 'also', 'just', 'only', 'still', 'already', 'always', 'never', 'often', 'soon', 'early', 'late', 'well', 'here', 'there', 'now', 'today', 'tomorrow', 'yesterday', 'tonight', 'beforehand', 'ahead', 'online', 'nationwide', 'worldwide', 'upstairs', 'downstairs', 'away', 'back']);
const POS_ADJS = new Set(['new', 'old', 'good', 'great', 'best', 'better', 'big', 'large', 'larger', 'small', 'smaller', 'long', 'short', 'high', 'higher', 'low', 'lower', 'free', 'full', 'next', 'last', 'first', 'second', 'third', 'main', 'top', 'final', 'local', 'annual', 'monthly', 'daily', 'weekly', 'spare', 'extra', 'attached', 'broken', 'open', 'closed', 'ready', 'clear', 'safe', 'modern', 'wooden', 'metal', 'glass', 'leather', 'white', 'black', 'blue', 'brown', 'striped', 'organic', 'heavy', 'light', 'eco-friendly', 'full-time', 'part-time', 'long-lasting', 'outdoor', 'indoor', 'international', 'corporate', 'standard', 'legal', 'senior', 'qualified', 'popular', 'famous', 'foreign', 'net', 'summer', 'holiday', 'clean', 'express', 'restricted', 'minor', 'upcoming', 'previous', 'entire', 'regular']);
const POS_VERBS = new Set(['sign', 'return', 'meet', 'make', 'made', 'take', 'takes', 'took', 'get', 'got', 'give', 'gave', 'go', 'went', 'come', 'came', 'coming', 'see', 'saw', 'send', 'sent', 'keep', 'kept', 'ask', 'tell', 'told', 'say', 'said', 'work', 'works', 'worked', 'working', 'need', 'needs', 'needed', 'use', 'uses', 'used', 'using', 'check', 'review', 'follow', 'read', 'pay', 'paid', 'buy', 'buying', 'bought', 'sell', 'sold', 'find', 'found', 'show', 'leave', 'leaves', 'left', 'arrive', 'arrived', 'start', 'starts', 'started', 'open', 'opens', 'opened', 'close', 'closed', 'help', 'helps', 'helped', 'call', 'book', 'booked', 'plan', 'plans', 'planned', 'decide', 'decided', 'prefer', 'include', 'includes', 'included', 'serve', 'served', 'store', 'stored', 'hold', 'holding', 'carry', 'carrying', 'wear', 'wearing', 'walk', 'walking', 'climb', 'climbing', 'push', 'pushing', 'cross', 'crossing', 'sit', 'seated', 'line', 'lined', 'tie', 'tied', 'shade', 'shaded', 'gather', 'gathered', 'erect', 'erected', 'build', 'built', 'create', 'created', 'boost', 'boosted', 'rise', 'rose', 'raise', 'raised', 'cover', 'covers', 'save', 'saves', 'value', 'values', 'discuss', 'discussed', 'reach', 'reached', 'interview', 'interviewed', 'celebrate', 'celebrating', 'pick', 'hand', 'handing', 'strive', 'complete', 'receive', 'receives', 'received', 'offer', 'offers', 'offered', 'exchange', 'own', 'owns', 'report', 'handle', 'collect', 'enjoy', 'run', 'runs', 'put', 'fill', 'reply', 'try', 'protect', 'upgrade', 'improve', 'fix', 'fixed', 'park', 'drive', 'wait', 'waiting', 'begin', 'won']);

export interface AnnotatedToken {
  word: string;
  cls: string;
  tag: string;
  isTarget: boolean;
}

export function annotateSentence(sentence: string, targetWord: string): AnnotatedToken[] {
  const words = sentence.split(/\s+/).filter(Boolean);
  const targetParts = targetWord.toLowerCase().split(/\s+/);
  const cleans = words.map(w => w.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, '').toLowerCase());

  return words.map((raw, i) => {
    const clean = cleans[i];
    const prevClean = cleans[i - 1] || '';
    const isTarget = targetParts.some(tp => clean === tp || (clean.startsWith(tp) && clean.length <= tp.length + 3));

    if (!clean) return { word: raw, cls: 'pos-fn', tag: '', isTarget };
    if (/^\d|^\$/.test(clean)) return { word: raw, cls: 'pos-adj', tag: 'Số', isTarget };
    if (POS_AUX.has(clean)) return { word: raw, cls: 'pos-v', tag: 'ĐT', isTarget };
    if (POS_PRONS.has(clean)) return { word: raw, cls: 'pos-fn', tag: 'Đại từ', isTarget };
    if (POS_DETS.has(clean)) return { word: raw, cls: 'pos-fn', tag: 'Hạn định', isTarget };
    if (POS_CONJS.has(clean) && !POS_PREPS.has(clean)) return { word: raw, cls: 'pos-prep', tag: 'Liên từ', isTarget };
    if (POS_PREPS.has(clean)) return { word: raw, cls: 'pos-prep', tag: 'Giới từ', isTarget };
    if (clean === 'please' || POS_ADVS.has(clean)) return { word: raw, cls: 'pos-adv', tag: 'Trạng từ', isTarget };
    if ((prevClean === 'to' || POS_AUX.has(prevClean) || prevClean === 'please' || i === 0) && POS_VERBS.has(clean)) {
      return { word: raw, cls: 'pos-v', tag: 'Động từ', isTarget };
    }
    if (POS_ADJS.has(clean)) return { word: raw, cls: 'pos-adj', tag: 'Tính từ', isTarget };
    if (VOCAB_POS_MAP.has(clean)) {
      const c = VOCAB_POS_MAP.get(clean) || 'pos-n';
      const mapTag: Record<string, string> = {
        'pos-n': 'Danh từ',
        'pos-v': 'Động từ',
        'pos-adj': 'Tính từ',
        'pos-adv': 'Trạng từ',
        'pos-prep': 'Giới từ'
      };
      return { word: raw, cls: c, tag: mapTag[c] || 'Từ', isTarget };
    }
    if (POS_VERBS.has(clean)) return { word: raw, cls: 'pos-v', tag: 'Động từ', isTarget };
    if (clean.endsWith('ly') && clean.length > 4 && !['apply', 'reply', 'supply', 'early', 'daily', 'monthly', 'weekly', 'friendly'].includes(clean)) {
      return { word: raw, cls: 'pos-adv', tag: 'Trạng từ', isTarget };
    }
    if (/(tion|sion|ment|ity|ance|ence|ness|ship)$/.test(clean)) return { word: raw, cls: 'pos-n', tag: 'Danh từ', isTarget };
    if (/(able|ible|ive|ous|ful|less|ic)$/.test(clean)) return { word: raw, cls: 'pos-adj', tag: 'Tính từ', isTarget };
    if (clean.endsWith('ing') && (POS_AUX.has(prevClean) || POS_PREPS.has(prevClean))) return { word: raw, cls: 'pos-v', tag: 'V-ing', isTarget };
    if (clean.endsWith('ed') && POS_AUX.has(prevClean)) return { word: raw, cls: 'pos-v', tag: 'Động từ', isTarget };
    return { word: raw, cls: 'pos-n', tag: 'Danh từ', isTarget };
  });
}

export function cleanEnToken(w: string): string {
  return w.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9']/g, '');
}

export interface DictationWordDiff {
  refWord: string;
  matched: boolean;
  wrongTyped: string;
}

export function evaluateDictation(
  reference: string,
  userInput: string
): { diffs: DictationWordDiff[]; correctCount: number; total: number; pct: number } {
  const refWords = reference.split(/\s+/).filter(Boolean);
  const userWords = userInput.trim().split(/\s+/).filter(Boolean);
  const userClean = userWords.map(cleanEnToken);

  let uPtr = 0;
  let correctCount = 0;
  const diffs: DictationWordDiff[] = refWords.map(rw => {
    const rc = cleanEnToken(rw);
    const rcNoApos = rc.replace(/'/g, '');
    let matched = false;
    let wrongTyped = '';

    for (let look = 0; look <= 2 && uPtr + look < userClean.length; look++) {
      const uc = userClean[uPtr + look];
      const ucNoApos = uc.replace(/'/g, '');
      if (uc === rc || ucNoApos === rcNoApos || (rc.length >= 5 && editDistance(ucNoApos, rcNoApos) <= 1)) {
        matched = true;
        uPtr = uPtr + look + 1;
        break;
      }
    }

    if (matched) {
      correctCount++;
    } else if (uPtr < userWords.length) {
      wrongTyped = userWords[uPtr];
      uPtr++;
    }
    return { refWord: rw, matched, wrongTyped };
  });

  const pct = refWords.length ? Math.round((correctCount / refWords.length) * 100) : 0;
  return { diffs, correctCount, total: refWords.length, pct };
}
