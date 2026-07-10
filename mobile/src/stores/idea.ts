import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Idea } from '@shared/types'
import { ideaApi } from '@shared/api'
import { useWebSocket } from '@/composables/useWebSocket'

export const useIdeaStore = defineStore('idea', () => {
  const ideas = ref<Idea[]>([])
  const loading = ref(false)

  const { onMessage } = useWebSocket()

  const sortedIdeas = computed(() =>
    [...ideas.value].sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  )

  const getIdeasByCategory = (category: string) =>
    sortedIdeas.value.filter(i => i.category === category)

  const fetchIdeas = async (workspaceId?: string) => {
    loading.value = true
    try {
      ideas.value = await ideaApi.getAll(workspaceId)
    } catch (e) {
      console.error('Failed to fetch ideas:', e)
    } finally {
      loading.value = false
    }
  }

  const addIdea = async (content: string, workspaceId?: string) => {
    loading.value = true
    try {
      const newIdea = await ideaApi.create(content, workspaceId)
      const exists = ideas.value.some(i => i.id === newIdea.id)
      if (!exists) ideas.value.unshift(newIdea)
      return newIdea
    } catch (e) {
      console.error('Failed to create idea:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  const updateIdea = async (id: string, data: Partial<Idea>) => {
    loading.value = true
    try {
      const updated = await ideaApi.update(id, data)
      const idx = ideas.value.findIndex(i => i.id === id)
      if (idx !== -1) ideas.value[idx] = updated
      return updated
    } catch (e) {
      console.error('Failed to update idea:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  const deleteIdea = async (id: string) => {
    loading.value = true
    try {
      await ideaApi.delete(id)
      ideas.value = ideas.value.filter(i => i.id !== id)
    } catch (e) {
      console.error('Failed to delete idea:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  onMessage('idea_created', (data: any) => {
    if (!ideas.value.some(i => i.id === data.id)) {
      ideas.value.unshift(data as Idea)
    }
  })

  onMessage('idea_updated', (data: any) => {
    const idx = ideas.value.findIndex(i => i.id === data.id)
    if (idx !== -1) ideas.value[idx] = data as Idea
  })

  onMessage('idea_deleted', (data: any) => {
    ideas.value = ideas.value.filter(i => i.id !== data.id)
  })

  return {
    ideas,
    loading,
    sortedIdeas,
    getIdeasByCategory,
    fetchIdeas,
    addIdea,
    updateIdea,
    deleteIdea,
  }
})
