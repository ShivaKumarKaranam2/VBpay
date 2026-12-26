export const tokens = {
  rupeeText: {
    fontVariant: ['tabular-nums'] as const,
  },
  categoryDots: {
    food: '#F59E0B',
    travel: '#3B82F6',
    shopping: '#8B5CF6',
    bills: '#14B8A6',
    other: '#64748B',
  },
  state: {
    green: { color: '#16A34A', icon: '✓', label: 'On track' },
    amber: { color: '#D97706', icon: '!', label: 'Caution' },
    red: { color: '#DC2626', icon: '×', label: 'Alert' },
  },
} as const;
