export const colors = {
  paper: '#F2F4EF',
  card: '#FFFFFF',
  ink: '#182420',
  inkSoft: '#5A665D',
  inkFaint: '#94A398',
  line: '#DEE3D8',
  lineSoft: '#E9ECE5',
  brass: '#B98429',
  brassDeep: '#8C6220',
  brassTint: '#F3E6CB',
  forest: '#1F3D2E',
  forestSoft: '#2C5240',
  paid: '#2F6B4F',
  paidTint: '#E1EEE6',
  partial: '#B98429',
  partialTint: '#F3E6CB',
  unpaid: '#AE4E30',
  unpaidTint: '#F4E1D9',
  vacant: '#9AA79D',
  vacantTint: '#EEF0EB',
  white: '#FFFFFF',
  overlay: 'rgba(10, 14, 12, 0.42)',
} as const;

export type RentStatus = 'paid' | 'partial' | 'unpaid' | 'vacant';

export function statusColors(status: string) {
  switch (status) {
    case 'paid':
      return { bg: colors.paidTint, fg: colors.paid, border: colors.paid };
    case 'partial':
    case 'in_progress':
      return { bg: colors.partialTint, fg: colors.partial, border: colors.partial };
    case 'unpaid':
    case 'open':
      return { bg: colors.unpaidTint, fg: colors.unpaid, border: colors.unpaid };
    case 'owner':
      return { bg: colors.brassTint, fg: colors.brassDeep, border: colors.brassDeep };
    case 'staff':
    case 'vacant':
    case 'resolved':
    case 'closed':
      return { bg: colors.vacantTint, fg: colors.inkSoft, border: colors.vacant };
    default:
      return { bg: colors.vacantTint, fg: colors.inkSoft, border: colors.vacant };
  }
}
