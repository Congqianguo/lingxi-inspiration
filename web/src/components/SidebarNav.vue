<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="logo">
        <span class="logo-icon">✨</span>
        <span class="logo-text">灵犀</span>
      </div>
    </div>

    <div class="search-box">
      <input
        v-model="query"
        placeholder="搜索灵感..."
        @input="handleSearch"
      />
    </div>

    <div class="nav-section">
      <div class="section-title">工作空间</div>
      <div class="ws-list">
        <div
          v-for="ws in workspaces"
          :key="ws.id"
          class="ws-item"
          :class="{ active: currentWsId === ws.id }"
          @click="switchWorkspace(ws.id)"
        >
          <span class="ws-icon">📁</span>
          <span class="ws-name">{{ ws.name }}</span>
        </div>
        <div class="ws-create" @click="showCreateWs = !showCreateWs">
          <span class="ws-icon">➕</span>
          <span class="ws-name">新建空间</span>
        </div>
        <div v-if="showCreateWs" class="ws-create-form">
          <input v-model="newWsName" placeholder="空间名称" @keyup.enter="createWs" />
          <button @click="createWs" :disabled="!newWsName.trim()">创建</button>
        </div>
      </div>
    </div>

    <div class="nav-section">
      <div class="section-title">分类</div>
      <div class="cat-list">
        <div
          class="cat-item"
          :class="{ active: activeCategory === 'all' }"
          @click="activeCategory = 'all'"
        >
          <span class="cat-dot" style="background: #6B7280"></span>
          <span class="cat-name">全部</span>
          <span class="cat-count">{{ totalCount }}</span>
        </div>
        <div
          v-for="cat in categories"
          :key="cat.id"
          class="cat-item"
          :class="{ active: activeCategory === cat.id }"
          @click="activeCategory = cat.id"
        >
          <span class="cat-dot" :style="{ background: getCatColor(cat.id) }"></span>
          <span class="cat-name">{{ cat.name }}</span>
          <span class="cat-count">{{ cat.count }}</span>
        </div>
      </div>
    </div>

    <div class="nav-section">
      <div class="section-title">高级功能</div>
      <div class="feature-list">
        <router-link to="/graph" class="nav-item">
          <span>🕸️</span>
          <span>知识图谱</span>
        </router-link>
        <div class="nav-item" @click="handleExport('markdown')">
          <span>📝</span>
          <span>导出 Markdown</span>
        </div>
        <div class="nav-item" @click="handleExport('pdf')">
          <span>📄</span>
          <span>导出 PDF</span>
        </div>
      </div>
    </div>

    <div class="nav-section bottom">
      <div class="user-info">
        <div class="user-avatar">👤</div>
        <div class="user-details">
          <div class="user-name">{{ authStore.user?.username || '用户' }}</div>
          <button class="logout-btn" @click="handleLogout">退出登录</button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWorkspaceStore } from '@/stores/workspace'
import { useCategoryStore } from '@/stores/category'
import { useIdeaStore } from '@/stores/idea'
import { useAuthStore } from '@/stores/auth'
import { CATEGORY_COLORS } from '@shared/constants'
import { useExport } from '@/composables/useExport'

import { useRouter } from 'vue-router'

const wsStore = useWorkspaceStore()
const catStore = useCategoryStore()
const ideaStore = useIdeaStore()
const authStore = useAuthStore()
const router = useRouter()
const { exportMarkdown, exportPDF } = useExport()

const query = ref('')
const activeCategory = ref('all')
const showCreateWs = ref(false)
const newWsName = ref('')

const workspaces = computed(() => wsStore.workspaces)
const currentWsId = computed(() => wsStore.currentWorkspaceId)
const categories = computed(() => catStore.categories)
const totalCount = computed(() => ideaStore.ideas.length)

const getCatColor = (id: string) => CATEGORY_COLORS[id] || '#6B7280'

const switchWorkspace = (id: string) => {
  wsStore.setCurrentWorkspace(id)
  ideaStore.fetchIdeas(id)
  catStore.fetchCategories(id)
}

const handleSearch = () => {
  ideaStore.setSearch(query.value)
}

const createWs = async () => {
  if (!newWsName.value.trim()) return
  const ws = await wsStore.createWorkspace(newWsName.value.trim())
  switchWorkspace(ws.id)
  newWsName.value = ''
  showCreateWs.value = false
}

const handleExport = (type: string) => {
  const ideas = ideaStore.ideas
  if (ideas.length === 0) {
    alert('当前没有可导出的灵感')
    return
  }
  if (type === 'markdown') {
    exportMarkdown(ideas)
  } else if (type === 'pdf') {
    exportPDF(ideas)
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(async () => {
  await wsStore.fetchWorkspaces()
  const wsId = wsStore.currentWorkspaceId
  await Promise.all([
    ideaStore.fetchIdeas(wsId),
    catStore.fetchCategories(wsId),
  ])
})
</script>

<style lang="scss" scoped>
.sidebar {
  width: 260px;
  background: #FFFFFF;
  border-right: 1px solid #E5E7EB;
  display: flex;
  flex-direction: column;
  height: 100vh;
  flex-shrink: 0;

  .sidebar-header {
    padding: 20px 20px 16px;

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;

      .logo-icon {
        font-size: 24px;
      }

      .logo-text {
        font-size: 20px;
        font-weight: 600;
        color: #8B5CF6;
      }
    }
  }

  .search-box {
    padding: 0 16px 16px;

    input {
      width: 100%;
      padding: 10px 14px;
      background: #F9FAFB;
      border: 1px solid #E5E7EB;
      border-radius: 8px;
      font-size: 13px;

      &:focus {
        border-color: #8B5CF6;
        background: #FFFFFF;
      }
    }
  }

  .nav-section {
    padding: 12px 12px;
    border-bottom: 1px solid #F3F4F6;

    &.bottom {
      margin-top: auto;
      border-bottom: none;
      border-top: 1px solid #F3F4F6;
    }

    .section-title {
      font-size: 11px;
      font-weight: 600;
      color: #9CA3AF;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 0 8px 8px;
    }

    .ws-list, .cat-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .ws-item, .ws-create, .cat-item, .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 10px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      color: #374151;

      &:hover {
        background: #F9FAFB;
      }

      &.active {
        background: #F3F0FF;
        color: #8B5CF6;
        font-weight: 500;
      }
    }

    .ws-icon, .cat-dot {
      font-size: 14px;
      width: 16px;
      text-align: center;
    }

    .cat-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }

    .ws-name, .cat-name {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .cat-count {
      font-size: 11px;
      color: #9CA3AF;
      background: #F3F4F6;
      padding: 2px 6px;
      border-radius: 10px;
    }

    .ws-create-form {
      margin-top: 6px;
      display: flex;
      gap: 6px;
      padding: 0 8px;

      input {
        flex: 1;
        padding: 6px 10px;
        border: 1px solid #E5E7EB;
        border-radius: 6px;
        font-size: 12px;
      }

      button {
        padding: 6px 12px;
        background: #8B5CF6;
        color: #FFFFFF;
        border-radius: 6px;
        font-size: 12px;

        &:disabled {
          background: #D1D5DB;
        }
      }
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #6B7280;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 10px;

      .user-avatar {
        font-size: 24px;
        width: 36px;
        height: 36px;
        background: #F3F0FF;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .user-details {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .user-name {
          font-size: 13px;
          font-weight: 500;
          color: #374151;
        }

        .logout-btn {
          font-size: 11px;
          color: #EF4444;
          background: none;
          border: none;
          padding: 2px 0;
          cursor: pointer;
          text-align: left;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }
}
</style>
