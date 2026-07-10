import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useIdeaStore } from '@/stores/idea'

vi.mock('@shared/api', () => ({
  ideaApi: {
    getAll: vi.fn().mockResolvedValue([]),
    getById: vi.fn().mockResolvedValue({}),
    create: vi.fn().mockImplementation((content: string) => Promise.resolve({ 
      id: `new-${Date.now()}`, 
      content, 
      category: '产品', 
      tags: [], 
      created_at: new Date().toISOString(), 
      updated_at: new Date().toISOString(), 
      related_ids: [], 
      workspace_id: 'default' 
    })),
    update: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
  },
}))

describe('Mobile Idea Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty ideas', () => {
    const store = useIdeaStore()
    expect(store.ideas).toEqual([])
    expect(store.loading).toBe(false)
  })

  it('should add idea', async () => {
    const store = useIdeaStore()
    const newIdea = await store.addIdea('test content')
    expect(store.ideas.length).toBe(1)
    expect(store.ideas[0].content).toBe('test content')
    expect(newIdea.content).toBe('test content')
  })

  it('should sort ideas by created_at descending', async () => {
    const store = useIdeaStore()
    await store.addIdea('first')
    await new Promise(r => setTimeout(r, 10))
    await store.addIdea('second')
    expect(store.sortedIdeas[0].content).toBe('second')
    expect(store.sortedIdeas[1].content).toBe('first')
  })

  it('should get ideas by category', async () => {
    const store = useIdeaStore()
    await store.addIdea('product idea')
    store.ideas.push({
      id: 'cat-1',
      content: 'design idea',
      category: '设计',
      tags: [],
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
      related_ids: [],
      workspace_id: 'default',
    })
    const productIdeas = store.getIdeasByCategory('产品')
    const designIdeas = store.getIdeasByCategory('设计')
    expect(productIdeas.length).toBe(1)
    expect(designIdeas.length).toBe(1)
  })

  it('should delete idea', async () => {
    const store = useIdeaStore()
    const newIdea = await store.addIdea('test content')
    await store.deleteIdea(newIdea.id)
    expect(store.ideas.length).toBe(0)
  })
})