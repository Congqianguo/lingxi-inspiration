import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Category } from '@shared/types'
import { categoryApi } from '@shared/api'

export const useCategoryStore = defineStore('category', () => {
  const categories = ref<Category[]>([])
  const loading = ref(false)

  const fetchCategories = async (workspaceId?: string) => {
    loading.value = true
    try {
      categories.value = await categoryApi.getAll(workspaceId)
    } catch (e) {
      console.error('Failed to fetch categories:', e)
    } finally {
      loading.value = false
    }
  }

  return {
    categories,
    loading,
    fetchCategories,
  }
})
