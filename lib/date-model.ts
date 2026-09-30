export const SIGNALS = [
  '今天晚上',
  '明天',
  '这个周末',
  '你来定',
  '午后',
  '傍晚',
  '晚饭后',
  '夜一点也行',
] as const;
export const VIBES = [
  { name: '轻松散步', hint: '走一段路，靠近一点', icon: 'Footprints' },
  { name: '吃点好吃的', hint: '把喜欢，放进一顿饭里', icon: 'Utensils' },
  {
    name: '看电影不说话也行',
    hint: '同一束光，同一个故事',
    icon: 'Clapperboard',
  },
  {
    name: '找个地方慢慢聊',
    hint: '今天的时间，可以慢一点',
    icon: 'MessagesSquare',
  },
  { name: '有点暧昧', hint: '有些心意，不用说太明白', icon: 'Heart' },
  { name: '像第一次约会', hint: '认真准备，也认真心动', icon: 'Sparkles' },
] as const;
export const FOODS = [
  { name: '日料', icon: '🍣' },
  { name: '烤肉', icon: '🥩' },
  { name: '粤菜', icon: '🥟' },
  { name: '火锅', icon: '🍲' },
  { name: '烧烤', icon: '🍢' },
  { name: '黑珍珠', icon: '🖤' },
  { name: '米其林', icon: '⭐' },
  { name: '西餐', icon: '🍝' },
  { name: '甜品咖啡', icon: '🍰' },
] as const;
export const TIMES = Array.from(
  { length: 17 },
  (_, i) =>
    `${String(12 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
);
export type DatePlan = {
  date: string;
  time: string;
  signals: string[];
  vibe: string;
  food: string;
};
export const emptyPlan = (): DatePlan => ({
  date: '',
  time: '',
  signals: [],
  vibe: '',
  food: '',
});
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const test = new Date(y, m - 1, d);
  return (
    y >= 2026 &&
    y <= 2100 &&
    test.getFullYear() === y &&
    test.getMonth() === m - 1 &&
    test.getDate() === d
  );
}
export function scheduleError(plan: DatePlan, today = localDate()) {
  if (!validDate(plan.date)) return '先选一个见面的日期吧。';
  if (plan.date < today) return '想见你，要从今天开始。换一个还没到的日期吧。';
  if (!TIMES.includes(plan.time)) return '选一个 12:00—20:00 之间的时间吧。';
  return '';
}
export function planError(plan: DatePlan, today = localDate()) {
  return (
    scheduleError(plan, today) ||
    (!plan.signals.length ? '至少给我一个小暗示吧。' : '') ||
    (!VIBES.some((v) => v.name === plan.vibe)
      ? '选一个今天的见面氛围吧。'
      : '') ||
    (plan.vibe === '吃点好吃的' && !FOODS.some((f) => f.name === plan.food)
      ? '再选一样想吃的，就可以见面啦。'
      : '')
  );
}
export function setVibe(plan: DatePlan, vibe: string): DatePlan {
  return { ...plan, vibe, food: vibe === '吃点好吃的' ? plan.food : '' };
}
export function formatDate(value: string) {
  if (!validDate(value)) return '';
  const [y, m, d] = value.split('-').map(Number);
  return `${m}月${d}日 · 周${'日一二三四五六'[new Date(y, m - 1, d).getDay()]}`;
}
export function describePlan(plan: DatePlan) {
  return [
    '和你的见面约定 ♡',
    `${formatDate(plan.date)} ${plan.time}`,
    `氛围：${plan.vibe}`,
    ...(plan.vibe === '吃点好吃的' ? [`想吃：${plan.food}`] : []),
    `我的小暗示：${plan.signals.join(' / ')}`,
    '带好胃口，我带好路线',
    '★ ★ ★ ★ ★',
  ].join('\n');
}
export function encodePlan(plan: DatePlan) {
  return btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(plan)), (b) =>
      String.fromCharCode(b),
    ).join(''),
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
export function decodePlan(encoded: string): DatePlan | null {
  try {
    if (encoded.length > 2400) return null;
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const text = new TextDecoder('utf-8', { fatal: true }).decode(
      Uint8Array.from(atob(normalized), (c) => c.charCodeAt(0)),
    );
    const p = JSON.parse(text);
    if (
      !p ||
      typeof p !== 'object' ||
      typeof p.date !== 'string' ||
      !validDate(p.date) ||
      !TIMES.includes(p.time) ||
      !Array.isArray(p.signals) ||
      p.signals.length < 1 ||
      p.signals.length > 8 ||
      new Set(p.signals).size !== p.signals.length ||
      !p.signals.every(
        (s: unknown) =>
          typeof s === 'string' && (SIGNALS as readonly string[]).includes(s),
      ) ||
      !VIBES.some((v) => v.name === p.vibe)
    )
      return null;
    if (p.vibe === '吃点好吃的' && !FOODS.some((f) => f.name === p.food))
      return null;
    return {
      date: p.date,
      time: p.time,
      signals: p.signals,
      vibe: p.vibe,
      food: p.vibe === '吃点好吃的' ? p.food : '',
    };
  } catch {
    return null;
  }
}
