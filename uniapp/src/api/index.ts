import type { Idea, GeneratedContent, Category, AIResponse } from '@/types'

const BASE_URL = '/api'

export const ideaApi = {
  getAll: async (): Promise<Idea[]> => {
    const res = await uni.request({ url: `${BASE_URL}/ideas`, method: 'GET' })
    return res.data as Idea[]
  },

  getById: async (id: string): Promise<Idea> => {
    const res = await uni.request({ url: `${BASE_URL}/ideas/${id}`, method: 'GET' })
    return res.data as Idea
  },

  create: async (content: string): Promise<Idea> => {
    const res = await uni.request({ 
      url: `${BASE_URL}/ideas`, 
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ content })
    })
    return res.data as Idea
  },

  update: async (id: string, data: Partial<Idea>): Promise<Idea> => {
    const res = await uni.request({ 
      url: `${BASE_URL}/ideas/${id}`, 
      method: 'PUT',
      header: { 'Content-Type': 'application/json' },
      data: JSON.stringify(data)
    })
    return res.data as Idea
  },

  delete: async (id: string): Promise<void> => {
    await uni.request({ url: `${BASE_URL}/ideas/${id}`, method: 'DELETE' })
  }
}

export const aiApi = {
  analyze: async (content: string): Promise<AIResponse> => {
    const res = await uni.request({ 
      url: `${BASE_URL}/ai/analyze`, 
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ content })
    })
    return res.data as AIResponse
  },

  generateArticle: async (ideaIds: string[]): Promise<string> => {
    const res = await uni.request({ 
      url: `${BASE_URL}/ai/generate/article`, 
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ idea_ids: ideaIds })
    })
    const data = res.data as { content: string }
    return data.content
  },

  generateMindmap: async (ideaIds: string[]): Promise<string> => {
    const res = await uni.request({ 
      url: `${BASE_URL}/ai/generate/mindmap`, 
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ idea_ids: ideaIds })
    })
    const data = res.data as { content: string }
    return data.content
  },

  generateTodo: async (ideaIds: string[]): Promise<string> => {
    const res = await uni.request({ 
      url: `${BASE_URL}/ai/generate/todo`, 
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ idea_ids: ideaIds })
    })
    const data = res.data as { content: string }
    return data.content
  }
}

export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const res = await uni.request({ url: `${BASE_URL}/categories`, method: 'GET' })
    return res.data as Category[]
  }
}

export const contentApi = {
  getAll: async (): Promise<GeneratedContent[]> => {
    const res = await uni.request({ url: `${BASE_URL}/contents`, method: 'GET' })
    return res.data as GeneratedContent[]
  },

  create: async (data: {
    title: string
    content: string
    type: GeneratedContent['type']
    source_idea_ids: string[]
  }): Promise<GeneratedContent> => {
    const res = await uni.request({ 
      url: `${BASE_URL}/contents`, 
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: JSON.stringify(data)
    })
    return res.data as GeneratedContent
  }
}