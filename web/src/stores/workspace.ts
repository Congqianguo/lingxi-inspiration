import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Workspace } from '@shared/types'
import { workspaceApi } from '@shared/api'

const STORAGE_KEY = 'lingxi.web.currentWorkspace'

const safeLoadWsId = (): string => {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v || 'default'
  } catch {
    return 'default'
  }
}

export const useWorkspaceStore = defineStore('workspace', () => {
  const workspaces = ref<Workspace[]>([])
  const currentWorkspaceId = ref<string>(safeLoadWsId())
  const loading = ref(false)

  const currentWorkspace = computed(
    () => workspaces.value.find(w => w.id === currentWorkspaceId.value) || null
  )

  const setCurrentWorkspace = (id: string) => {
    currentWorkspaceId.value = id
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch { /* ignore */ }
  }

  const fetchWorkspaces = async () => {
    loading.value = true
    try {
      workspaces.value = await workspaceApi.getAll()
      if (!workspaces.value.some(w => w.id === currentWorkspaceId.value)) {
        setCurrentWorkspace('default')
      }
    } catch (e) {
      console.error('Failed to fetch workspaces:', e)
    } finally {
      loading.value = false
    }
  }

  const createWorkspace = async (name: string, description = '') => {
    try {
      const ws = await workspaceApi.create({ name, description })
      workspaces.value.push(ws)
      return ws
    } catch (e) {
      console.error('Failed to create workspace:', e)
      throw e
    }
  }

  return {
    workspaces,
    currentWorkspaceId,
    currentWorkspace,
    loading,
    setCurrentWorkspace,
    fetchWorkspaces,
    createWorkspace,
  }
})
