import type {
  Idea,
  GeneratedContent,
  Category,
  AIResponse,
  Workspace,
  IdeaRelation,
  SearchResult,
  RelationType,
} from '../types'
import { API_BASE_URL } from '../constants'

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

let token: string | null = null

export const setAuthToken = (newToken: string | null) => {
  token = newToken
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> || {}),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  const res = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  })
  if (!res.ok) {
    const message = await res.text().catch(() => res.statusText)
    throw new ApiError(res.status, message)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const ideaApi = {
  getAll: (workspaceId?: string) =>
    request<Idea[]>(`/ideas${workspaceId ? `?workspace_id=${workspaceId}` : ''}`),

  getById: (id: string) => request<Idea>(`/ideas/${id}`),

  create: (content: string, workspaceId = 'default') =>
    request<Idea>('/ideas', {
      method: 'POST',
      body: JSON.stringify({ content, workspace_id: workspaceId }),
    }),

  update: (id: string, data: Partial<Idea>) =>
    request<Idea>(`/ideas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/ideas/${id}`, { method: 'DELETE' }),

  getRelations: (id: string) =>
    request<IdeaRelation[]>(`/ideas/${id}/relations`),

  createRelation: (sourceId: string, targetId: string, relationType: RelationType) =>
    request<IdeaRelation>(`/ideas/${sourceId}/relations`, {
      method: 'POST',
      body: JSON.stringify({ target_id: targetId, relation_type: relationType }),
    }),

  deleteRelation: (ideaId: string, relationId: string) =>
    request<void>(`/ideas/${ideaId}/relations/${relationId}`, { method: 'DELETE' }),
}

export const aiApi = {
  analyze: (content: string) =>
    request<AIResponse>('/ai/analyze', {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  generateArticle: (ideaIds: string[]) =>
    request<{ content: string }>('/ai/generate/article', {
      method: 'POST',
      body: JSON.stringify({ idea_ids: ideaIds }),
    }).then((d) => d.content),

  generateMindmap: (ideaIds: string[]) =>
    request<{ content: string }>('/ai/generate/mindmap', {
      method: 'POST',
      body: JSON.stringify({ idea_ids: ideaIds }),
    }).then((d) => d.content),

  generateTodo: (ideaIds: string[]) =>
    request<{ content: string }>('/ai/generate/todo', {
      method: 'POST',
      body: JSON.stringify({ idea_ids: ideaIds }),
    }).then((d) => d.content),

  generateOutline: (ideaIds: string[]) =>
    request<{ content: string }>('/ai/generate/outline', {
      method: 'POST',
      body: JSON.stringify({ idea_ids: ideaIds }),
    }).then((d) => d.content),
}

export const categoryApi = {
  getAll: (workspaceId?: string) =>
    request<Category[]>(`/categories${workspaceId ? `?workspace_id=${workspaceId}` : ''}`),
}

export const contentApi = {
  getAll: () => request<GeneratedContent[]>('/contents'),

  create: (data: {
    title: string
    content: string
    type: GeneratedContent['type']
    source_idea_ids: string[]
  }) =>
    request<GeneratedContent>('/contents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/contents/${id}`, { method: 'DELETE' }),
}

export const workspaceApi = {
  getAll: () => request<Workspace[]>('/workspaces'),

  getById: (id: string) => request<Workspace>(`/workspaces/${id}`),

  create: (data: { name: string; description?: string }) =>
    request<Workspace>('/workspaces', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<Pick<Workspace, 'name' | 'description'>>) =>
    request<Workspace>(`/workspaces/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/workspaces/${id}`, { method: 'DELETE' }),
}

export const searchApi = {
  search: (query: string, workspaceId?: string) => {
    const params = new URLSearchParams({ q: query })
    if (workspaceId) params.set('workspace_id', workspaceId)
    return request<SearchResult[]>(`/search?${params.toString()}`)
  },
}
