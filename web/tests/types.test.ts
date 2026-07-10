import { describe, it, expect } from 'vitest'
import { Idea, Workspace, IdeaRelation } from '@shared/types'

describe('Type Definitions', () => {
  it('should export Idea type', () => {
    const idea: Idea = {
      id: 'test-123',
      content: 'test content',
      category: '产品',
      tags: ['tag1', 'tag2'],
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      related_ids: [],
      workspace_id: 'default',
    }
    expect(idea.id).toBe('test-123')
    expect(idea.content).toBe('test content')
    expect(idea.category).toBe('产品')
    expect(Array.isArray(idea.tags)).toBe(true)
    expect(Array.isArray(idea.related_ids)).toBe(true)
  })

  it('should export Workspace type', () => {
    const ws: Workspace = {
      id: 'ws-1',
      name: 'Test Workspace',
      description: 'test',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }
    expect(ws.name).toBe('Test Workspace')
  })

  it('should export IdeaRelation type', () => {
    const rel: IdeaRelation = {
      id: 'rel-1',
      source_id: 'idea-1',
      target_id: 'idea-2',
      relation_type: 'related',
      created_at: '2024-01-01T00:00:00Z',
    }
    expect(rel.relation_type).toBe('related')
  })
})