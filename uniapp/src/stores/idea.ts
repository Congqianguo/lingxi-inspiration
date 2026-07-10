import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Idea } from '@/types'
import { ideaApi } from '@/api'

export const useIdeaStore = defineStore('idea', () => {
  const ideas = ref<Idea[]>([])
  const loading = ref(false)

  const sortedIdeas = computed(() => {
    return [...ideas.value].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  })

  const getIdeasByCategory = (category: string) => {
    return sortedIdeas.value.filter(idea => idea.category === category)
  }

  const fetchIdeas = async () => {
    loading.value = true
    try {
      ideas.value = await ideaApi.getAll()
    } catch (error) {
      console.error('Failed to fetch ideas:', error)
    } finally {
      loading.value = false
    }
  }

  const addIdea = async (content: string) => {
    loading.value = true
    try {
      const newIdea = await ideaApi.create(content)
      ideas.value.unshift(newIdea)
      return newIdea
    } catch (error) {
      console.error('Failed to create idea:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateIdea = async (id: string, data: Partial<Idea>) => {
    loading.value = true
    try {
      const updatedIdea = await ideaApi.update(id, data)
      const index = ideas.value.findIndex(i => i.id === id)
      if (index !== -1) {
        ideas.value[index] = updatedIdea
      }
      return updatedIdea
    } catch (error) {
      console.error('Failed to update idea:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const deleteIdea = async (id: string) => {
    loading.value = true
    try {
      await ideaApi.delete(id)
      ideas.value = ideas.value.filter(i => i.id !== id)
    } catch (error) {
      console.error('Failed to delete idea:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    ideas,
    loading,
    sortedIdeas,
    getIdeasByCategory,
    fetchIdeas,
    addIdea,
    updateIdea,
    deleteIdea
  }
})