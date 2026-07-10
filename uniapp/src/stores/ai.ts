import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AIResponse } from '@/types'
import { aiApi } from '@/api'

export const useAIStore = defineStore('ai', () => {
  const analyzing = ref(false)
  const generating = ref(false)

  const analyzeIdea = async (content: string): Promise<AIResponse> => {
    analyzing.value = true
    try {
      return await aiApi.analyze(content)
    } catch (error) {
      console.error('AI analysis failed:', error)
      return { success: false, message: '分析失败' }
    } finally {
      analyzing.value = false
    }
  }

  const generateArticle = async (ideaIds: string[]): Promise<string> => {
    generating.value = true
    try {
      return await aiApi.generateArticle(ideaIds)
    } catch (error) {
      console.error('Article generation failed:', error)
      throw error
    } finally {
      generating.value = false
    }
  }

  const generateMindmap = async (ideaIds: string[]): Promise<string> => {
    generating.value = true
    try {
      return await aiApi.generateMindmap(ideaIds)
    } catch (error) {
      console.error('Mindmap generation failed:', error)
      throw error
    } finally {
      generating.value = false
    }
  }

  const generateTodo = async (ideaIds: string[]): Promise<string> => {
    generating.value = true
    try {
      return await aiApi.generateTodo(ideaIds)
    } catch (error) {
      console.error('Todo generation failed:', error)
      throw error
    } finally {
      generating.value = false
    }
  }

  return {
    analyzing,
    generating,
    analyzeIdea,
    generateArticle,
    generateMindmap,
    generateTodo
  }
})