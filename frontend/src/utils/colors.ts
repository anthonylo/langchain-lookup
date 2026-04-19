const PALETTE = [
  { bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  { bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/30' },
  { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30' },
  { bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30' },
  { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30' },
  { bg: 'bg-teal-500/15', text: 'text-teal-400', border: 'border-teal-500/30' },
  { bg: 'bg-pink-500/15', text: 'text-pink-400', border: 'border-pink-500/30' },
  { bg: 'bg-sky-500/15', text: 'text-sky-400', border: 'border-sky-500/30' },
];

const CHART_COLORS = [
  '#6366f1', '#10b981', '#8b5cf6', '#f59e0b',
  '#f43f5e', '#06b6d4', '#f97316', '#14b8a6',
  '#ec4899', '#0ea5e9',
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (s.charCodeAt(i) + ((h << 5) - h)) >>> 0;
  }
  return h;
}

export function getCategoryColor(category: string) {
  return PALETTE[hashString(category) % PALETTE.length];
}

export function getCategoryChartColor(category: string): string {
  return CHART_COLORS[hashString(category) % CHART_COLORS.length];
}
