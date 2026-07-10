import type { RelationType } from '@/types'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export const CATEGORIES = [
  { id: '工作', name: '工作', color: '#3B82F6' },
  { id: '生活', name: '生活', color: '#10B981' },
  { id: '创意', name: '创意', color: '#8B5CF6' },
  { id: '学习', name: '学习', color: '#F59E0B' },
  { id: '其他', name: '其他', color: '#6B7280' },
] as const

export const CATEGORY_COLORS: Record<string, string> = CATEGORIES.reduce(
  (acc, c) => ({ ...acc, [c.id]: c.color }),
  {}
)

export const RELATION_TYPES: { value: RelationType; label: string }[] = [
  { value: 'related', label: '相关' },
  { value: 'derivative', label: '衍生' },
  { value: 'contradict', label: '对立' },
  { value: 'support', label: '支撑' },
]

export const PRIMARY_COLOR = '#8B5CF6'
