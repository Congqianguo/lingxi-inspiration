<template>
  <div class="idea-list-panel">
    <div class="panel-header">
      <div class="header-top">
        <h2>{{ currentWsName }}</h2>
        <span class="count">{{ filteredIdeas.length }} 条灵感</span>
      </div>
      <div class="view-toggle">
        <button
          :class="{ active: viewMode === 'list' }"
          @click="viewMode = 'list'"
        >列表</button>
        <button
          :class="{ active: viewMode === 'card' }"
          @click="viewMode = 'card'"
        >卡片</button>
      </div>
    </div>

    <div class="idea-list" :class="viewMode">
      <div v-if="filteredIdeas.length === 0" class="empty">
        <p>暂无灵感</p>
        <button class="add-btn" @click="showAddInput = true">+ 新建灵感</button>
      </div>

      <div
        v-for="idea in filteredIdeas"
        :key="idea.id"
        class="idea-item"
        :class="{ selected: selectedId === idea.id }"
        @click="selectIdea(idea.id)"
      >
        <div class="item-checkbox" @click.stop="toggleSelect(idea.id)">
          <span v-if="selectedIds.has(idea.id)">✓</span>
        </div>
        <div class="item-content">
          <p class="preview">{{ idea.content }}</p>
          <div class="item-meta">
            <span class="category" :style="{ background: getCatColor(idea.category) }">
              {{ idea.category }}
            </span>
            <span class="time">{{ formatTime(idea.created_at) }}</span>
          </div>
          <div v-if="idea.tags?.length" class="item-tags">
            <span v-for="tag in idea.tags.slice(0, 3)" :key="tag" class="tag">
              #{{ tag }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showAddInput" class="add-overlay" @click.self="showAddInput = false">
      <div class="add-modal">
        <h3>新建灵感</h3>
        <textarea v-model="newContent" placeholder="记录你的灵感..." rows="6" />
        <div class="actions">
          <button @click="showAddInput = false">取消</button>
          <button class="primary" @click="handleCreate" :disabled="!newContent.trim()">
            创建
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import { useWorkspaceStore } from '@/stores/workspace'
import { CATEGORY_COLORS } from '@shared/constants'

const ideaStore = useIdeaStore()
const wsStore = useWorkspaceStore()

const viewMode = ref<'list' | 'card'>('list')
const showAddInput = ref(false)
const newContent = ref('')

const filteredIdeas = computed(() => ideaStore.filteredIdeas)
const selectedId = computed(() => ideaStore.selectedId)
const selectedIds = computed(() => ideaStore.selectedIds)
const currentWsName = computed(() => wsStore.currentWorkspace?.name || '默认空间')

const getCatColor = (cat: string) => CATEGORY_COLORS[cat] || '#6B7280'

const selectIdea = (id: string) => {
  ideaStore.selectIdea(id)
}

const toggleSelect = (id: string) => {
  ideaStore.toggleSelect(id)
}

const formatTime = (t: string) => {
  const d = new Date(t)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 86400000) {
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    return `${Math.floor(diff / 3600000)}小时前`
  }
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`
}

const handleCreate = async () => {
  if (!newContent.value.trim()) return
  try {
    const idea = await ideaStore.addIdea(newContent.value.trim(), wsStore.currentWorkspaceId)
    ideaStore.selectIdea(idea.id)
    newContent.value = ''
    showAddInput.value = false
  } catch (e) {
    console.error('Create failed:', e)
  }
}
</script>

<style lang="scss" scoped>
.idea-list-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #F9FAFB;
  min-width: 300px;
  border-right: 1px solid #E5E7EB;

  .panel-header {
    padding: 20px 24px 16px;
    border-bottom: 1px solid #E5E7EB;
    background: #FFFFFF;

    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      h2 {
        font-size: 18px;
        font-weight: 600;
        color: #1F2937;
      }

      .count {
        font-size: 13px;
        color: #9CA3AF;
      }
    }

    .view-toggle {
      display: flex;
      gap: 4px;
      background: #F3F4F6;
      border-radius: 8px;
      padding: 3px;
      width: fit-content;

      button {
        padding: 6px 14px;
        font-size: 12px;
        color: #6B7280;
        border-radius: 6px;

        &.active {
          background: #FFFFFF;
          color: #8B5CF6;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }
      }
    }
  }

  .idea-list {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    &.card {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 12px;
      align-content: start;
    }

    .empty {
      text-align: center;
      padding: 60px 20px;
      color: #9CA3AF;

      p {
        margin-bottom: 16px;
      }

      .add-btn {
        padding: 10px 20px;
        background: #8B5CF6;
        color: #FFFFFF;
        border-radius: 8px;
        font-size: 13px;
      }
    }

    .idea-item {
      background: #FFFFFF;
      border-radius: 10px;
      padding: 14px 16px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.15s;
      display: flex;
      gap: 12px;

      &:hover {
        border-color: #E5E7EB;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      }

      &.selected {
        border-color: #8B5CF6;
        background: #FAF8FF;
      }

      .item-checkbox {
        width: 18px;
        height: 18px;
        border: 2px solid #D1D5DB;
        border-radius: 4px;
        flex-shrink: 0;
        margin-top: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        color: #FFFFFF;

        &:hover {
          border-color: #8B5CF6;
        }

        span {
          font-weight: bold;
        }
      }

      .idea-item.selected .item-checkbox {
        background: #8B5CF6;
        border-color: #8B5CF6;
      }

      .item-content {
        flex: 1;
        min-width: 0;

        .preview {
          font-size: 14px;
          line-height: 1.5;
          color: #1F2937;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          margin-bottom: 8px;
        }

        .item-meta {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 6px;

          .category {
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 11px;
            color: #FFFFFF;
          }

          .time {
            font-size: 12px;
            color: #9CA3AF;
          }
        }

        .item-tags {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;

          .tag {
            font-size: 11px;
            color: #8B5CF6;
            background: #F3F0FF;
            padding: 1px 6px;
            border-radius: 6px;
          }
        }
      }
    }
  }

  .add-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;

    .add-modal {
      background: #FFFFFF;
      border-radius: 16px;
      padding: 24px;
      width: 500px;
      max-width: 90vw;

      h3 {
        font-size: 18px;
        margin-bottom: 16px;
        color: #1F2937;
      }

      textarea {
        width: 100%;
        padding: 12px 14px;
        border: 1px solid #E5E7EB;
        border-radius: 10px;
        font-size: 14px;
        line-height: 1.6;
        resize: vertical;
        font-family: inherit;

        &:focus {
          border-color: #8B5CF6;
          outline: none;
        }
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 16px;

        button {
          padding: 8px 20px;
          border-radius: 8px;
          font-size: 13px;
          color: #6B7280;

          &.primary {
            background: #8B5CF6;
            color: #FFFFFF;

            &:disabled {
              background: #D1D5DB;
              cursor: not-allowed;
            }
          }
        }
      }
    }
  }
}
</style>
