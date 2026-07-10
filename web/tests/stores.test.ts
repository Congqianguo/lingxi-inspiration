import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useIdeaStore } from '@/stores/idea'
import { useWorkspaceStore } from '@/stores/workspace'

vi.mock('@shared/api', () => ({
  ideaApi: {
    getAll: vi.fn().mockResolvedValue([]),
    getById: vi.fn().mockResolvedValue({}),
    create: vi.fn().mockResolvedValue({ id: 'new-1', content: 'test', category: '产品', tags: [], created_at: '2024-01-01', updated_at: '2024-01-01', related_ids: [], workspace_id: 'default' }),
    update: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
  },
  workspaceApi: {
    getAll: vi.fn().mockResolvedValue([]),
    getById: vi.fn().mockResolvedValue({}),
    create: vi.fn().mockResolvedValue({ id: 'new-ws', name: 'test', description: '', created_at: '2024-01-01', updated_at: '2024-01-01' }),
    update: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
  },
}))

describe('Idea Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty ideas', () => {
    const store = useIdeaStore()
    expect(store.ideas).toEqual([])
    expect(store.selectedIdea).toBeNull()
  })

  it('should add idea', async () => {
    const store = useIdeaStore()
    await store.addIdea('test content')
    expect(store.ideas.length).toBe(1)
    expect(store.ideas[0].content).toBe('test')
  })

  it('should select idea', async () => {
    const store = useIdeaStore()
    await store.addIdea('test content')
    store.selectIdea('new-1')
    expect(store.selectedIdea?.id).toBe('new-1')
  })

  it('should delete idea', async () => {
    const store = useIdeaStore()
    await store.addIdea('test content')
    await store.deleteIdea('new-1')
    expect(store.ideas.length).toBe(0)
  })
})

describe('Workspace Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default workspace', () => {
    const store = useWorkspaceStore()
    expect(store.currentWorkspaceId).toBe('default')
  })

  it('should set current workspace', () => {
    const store = useWorkspaceStore()
    store.setCurrentWorkspace('ws-1')
    expect(store.currentWorkspaceId).toBe('ws-1')
  })
})