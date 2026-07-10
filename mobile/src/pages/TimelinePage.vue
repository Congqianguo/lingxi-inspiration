<template>
  <div class="timeline-page">
    <div class="header">
      <h1>灵犀</h1>
      <div class="search-box">
        <input v-model="query" placeholder="搜索灵感..." @input="handleSearch" />
      </div>
    </div>

    <div class="filter-bar">
      <button
        v-for="cat in categories"
        :key="cat.id"
        class="filter-item"
        :class="{ active: activeCategory === cat.id }"
        @click="activeCategory = cat.id"
      >
        {{ cat.name }}
        <span class="count">{{ cat.count }}</span>
      </button>
    </div>

    <div class="idea-list">
      <div v-if="filteredIdeas.length === 0" class="empty">
        <p>暂无灵感记录</p>
        <router-link to="/capture" class="add-btn">记录第一条</router-link>
      </div>
      <div
        v-for="idea in filteredIdeas"
        :key="idea.id"
        class="idea-card"
        @click="showDetail(idea)"
      >
        <div class="idea-content">{{ idea.content }}</div>
        <div class="idea-meta">
          <span class="category" :style="{ background: getCategoryColor(idea.category) }">
            {{ idea.category }}
          </span>
          <span class="time">{{ formatTime(idea.created_at) }}</span>
        </div>
        <div v-if="idea.tags?.length" class="idea-tags">
          <span v-for="tag in idea.tags.slice(0, 3)" :key="tag" class="tag">
            #{{ tag }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="selectedIdea" class="detail-modal" @click.self="selectedIdea = null">
      <div class="detail-content">
        <div class="detail-header">
          <span class="category" :style="{ background: getCategoryColor(selectedIdea.category) }">
            {{ selectedIdea.category }}
          </span>
          <button class="close" @click="selectedIdea = null">×</button>
        </div>
        <p class="detail-text">{{ selectedIdea.content }}</p>
        <div class="detail-meta">
          <span>{{ formatTime(selectedIdea.created_at) }}</span>
          <button class="delete-btn" @click="handleDelete(selectedIdea.id)">
            删除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import { useCategoryStore } from '@/stores/category'
import type { Idea } from '@shared/types'
import { CATEGORY_COLORS } from '@shared/constants'

const ideaStore = useIdeaStore()
const catStore = useCategoryStore()

const activeCategory = ref('全部')
const query = ref('')
const selectedIdea = ref<Idea | null>(null)

const categories = computed(() => [
  { id: '全部', name: '全部', count: ideaStore.sortedIdeas.length, color: '#6B7280' },
  ...catStore.categories,
])

const filteredIdeas = computed(() => {
  let list = ideaStore.sortedIdeas
  if (activeCategory.value !== '全部') {
    list = list.filter(i => i.category === activeCategory.value)
  }
  if (query.value.trim()) {
    const q = query.value.toLowerCase()
    list = list.filter(i => i.content.toLowerCase().includes(q))
  }
  return list
})

const getCategoryColor = (cat: string) =>
  CATEGORY_COLORS[cat] || '#6B7280'

const formatTime = (t: string) => {
  const d = new Date(t)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const showDetail = (idea: Idea) => {
  selectedIdea.value = idea
}

const handleDelete = async (id: string) => {
  if (!confirm('确定删除这条灵感吗？')) return
  await ideaStore.deleteIdea(id)
  selectedIdea.value = null
}

const handleSearch = () => {
  // 实时过滤，无需额外逻辑
}

onMounted(async () => {
  await Promise.all([
    ideaStore.fetchIdeas(),
    catStore.fetchCategories(),
  ])
})
</script>

<style lang="scss" scoped>
.timeline-page {
  padding: 24px 20px;

  .header {
    margin-bottom: 20px;

    h1 {
      font-size: 28px;
      font-weight: 600;
      color: #8B5CF6;
      margin-bottom: 16px;
    }

    .search-box {
      input {
        width: 100%;
        padding: 12px 16px;
        border-radius: 12px;
        background: #FFFFFF;
        font-size: 14px;
        border: 1px solid #E5E7EB;
      }
    }
  }

  .filter-bar {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 8px;
    margin-bottom: 16px;

    .filter-item {
      flex-shrink: 0;
      padding: 8px 16px;
      border-radius: 20px;
      background: #FFFFFF;
      color: #6B7280;
      font-size: 13px;
      border: 1px solid #E5E7EB;

      &.active {
        background: #8B5CF6;
        color: #FFFFFF;
        border-color: #8B5CF6;
      }

      .count {
        margin-left: 4px;
        opacity: 0.7;
      }
    }
  }

  .idea-list {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .empty {
      text-align: center;
      padding: 60px 20px;
      color: #9CA3AF;

      p {
        margin-bottom: 16px;
      }

      .add-btn {
        display: inline-block;
        padding: 12px 24px;
        background: #8B5CF6;
        color: #FFFFFF;
        border-radius: 12px;
        text-decoration: none;
        font-size: 14px;
      }
    }

    .idea-card {
      background: #FFFFFF;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

      .idea-content {
        font-size: 15px;
        line-height: 1.6;
        color: #1F2937;
        margin-bottom: 12px;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .idea-meta {
        display: flex;
        align-items: center;
        gap: 10px;

        .category {
          padding: 3px 10px;
          border-radius: 12px;
          font-size: 11px;
          color: #FFFFFF;
        }

        .time {
          font-size: 12px;
          color: #9CA3AF;
        }
      }

      .idea-tags {
        margin-top: 8px;
        display: flex;
        gap: 6px;
        flex-wrap: wrap;

        .tag {
          font-size: 11px;
          color: #8B5CF6;
          background: #F3F0FF;
          padding: 2px 8px;
          border-radius: 8px;
        }
      }
    }
  }

  .detail-modal {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    padding: 20px;

    .detail-content {
      background: #FFFFFF;
      border-radius: 20px;
      padding: 24px;
      width: 100%;
      max-width: 500px;

      .detail-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;

        .category {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          color: #FFFFFF;
        }

        .close {
          font-size: 24px;
          color: #9CA3AF;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }

      .detail-text {
        font-size: 16px;
        line-height: 1.8;
        color: #1F2937;
        margin-bottom: 16px;
        white-space: pre-wrap;
      }

      .detail-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 12px;
        border-top: 1px solid #F3F4F6;
        font-size: 13px;
        color: #9CA3AF;

        .delete-btn {
          color: #EF4444;
          font-size: 13px;
        }
      }
    }
  }
}
</style>
