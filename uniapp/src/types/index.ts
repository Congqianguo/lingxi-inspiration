export interface Idea {
  id: string
  content: string
  category: string
  tags: string[]
  created_at: string
  updated_at: string
  related_ids: string[]
}

export interface Category {
  id: string
  name: string
  color: string
  count: number
}

export interface GeneratedContent {
  id: string
  title: string
  content: string
  type: 'article' | 'mindmap' | 'todo' | 'outline'
  source_idea_ids: string[]
  created_at: string
}

export interface AIResponse {
  success: boolean
  data?: {
    category: string
    tags: string[]
    summary?: string
  }
  message?: string
}