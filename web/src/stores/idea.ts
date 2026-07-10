import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Idea } from '@shared/types'
import { ideaApi, searchApi } from '@shared/api'
import { useWebSocket } from '@/composables/useWebSocket'

export const useIdeaStore = defineStore('idea', () => {
  const ideas = ref<Idea[]>([])
  const loading = ref(false)
  const selectedId = ref<string | null>(null)
  const searchQuery = ref('')
  const selectedIds = ref<Set<string>>(new Set())

  const { onMessage } = useWebSocket()

  const sortedIdeas = computed(() =>
    [...ideas.value].sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  )

  const filteredIdeas = computed(() => {
    let list = sortedIdeas.value
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      list = list.filter(i =>
        i.content.toLowerCase().includes(q) ||
        i.tags.some(t => t.toLowerCase().includes(q))
      )
    }
    return list
  })

  const selectedIdea = computed(() =>
    selectedId.value ? ideas.value.find(i => i.id === selectedId.value) || null : null
  )

  const selectIdea = (id: string | null) => {
    selectedId.value = id
  }

  const setSearch = (q: string) => {
    searchQuery.value = q
  }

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
    try {
      const newIdea = await ideaApi.create(content, workspaceId)
      const exists = ideas.value.some(i => i.id === newIdea.id)
      if (!exists) ideas.value.unshift(newIdea)
      return newIdea
    } catch (e) {
      console.error('Failed to create idea:', e)
      throw e
    }
  }

  const updateIdea = async (id: string, data: Partial<Idea>) => {
    try {
      const updated = await ideaApi.update(id, data)
      const idx = ideas.value.findIndex(i => i.id === id)
      if (idx !== -1) ideas.value[idx] = updated
      return updated
    } catch (e) {
      console.error('Failed to update idea:', e)
      throw e
    }
  }

  const deleteIdea = async (id: string) => {
    try {
      await ideaApi.delete(id)
      ideas.value = ideas.value.filter(i => i.id !== id)
      if (selectedId.value === id) selectedId.value = null
      selectedIds.value.delete(id)
    } catch (e) {
      console.error('Failed to delete idea:', e)
      throw e
    }
  }

  const toggleSelect = (id: string) => {
    if (selectedIds.value.has(id)) {
      selectedIds.value.delete(id)
    } else {
      selectedIds.value.add(id)
    }
    selectedIds.value = new Set(selectedIds.value)
  }

  const clearSelection = () => {
    selectedIds.value.clear()
    selectedIds.value = new Set()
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
    if (selectedId.value === data.id) selectedId.value = null
  })

  return {
    ideas,
    loading,
    selectedId,
    selectedIdea,
    searchQuery,
    sortedIdeas,
    filteredIdeas,
    selectedIds,
    selectIdea,
    setSearch,
    fetchIdeas,
    addIdea,
    updateIdea,
    deleteIdea,
    toggleSelect,
    clearSelection,
  }
})
