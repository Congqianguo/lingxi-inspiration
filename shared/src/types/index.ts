export interface Idea {
  id: string
  content: string
  category: string
  tags: string[]
  created_at: string
  updated_at: string
  related_ids: string[]
  workspace_id: string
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

export interface Workspace {
  id: string
  name: string
  description: string
  created_at: string
  updated_at: string
}

export type RelationType = 'related' | 'derivative' | 'contradict' | 'support'

export interface IdeaRelation {
  id: string
  source_id: string
  target_id: string
  relation_type: RelationType
  created_at: string
}

export interface SearchResult {
  id: string
  content: string
  category: string
  snippet: string
  rank: number
}

export type WebSocketMessageType =
  | 'idea_created'
  | 'idea_updated'
  | 'idea_deleted'
  | 'workspace_created'
  | 'workspace_updated'
  | 'workspace_deleted'
  | 'relation_created'
  | 'relation_deleted'

export interface WebSocketMessage {
  type: WebSocketMessageType
  data: unknown
  timestamp: string
}
