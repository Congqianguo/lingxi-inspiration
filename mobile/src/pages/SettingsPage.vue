<template>
  <div class="settings-page">
    <h1>设置</h1>

    <section class="section">
      <h2>工作空间</h2>
      <div class="ws-list">
        <div
          v-for="ws in workspaces"
          :key="ws.id"
          class="ws-item"
          :class="{ active: currentWsId === ws.id }"
          @click="switchWorkspace(ws.id)"
        >
          <span class="ws-name">{{ ws.name }}</span>
          <span v-if="currentWsId === ws.id" class="check">✓</span>
        </div>
      </div>
      <div class="ws-create">
        <input v-model="newWsName" placeholder="新建工作空间..." />
        <button @click="createWorkspace" :disabled="!newWsName.trim()">创建</button>
      </div>
    </section>

    <section class="section">
      <h2>AI 服务</h2>
      <div class="ai-status">
        <span class="label">状态</span>
        <span class="status" :class="{ enabled: aiEnabled }">
          {{ aiEnabled ? '已启用' : '未启用' }}
        </span>
      </div>
      <p class="tip">
        {{ aiEnabled
          ? '后端已配置 OpenAI API Key，将使用真实 AI 进行分类和内容生成。'
          : '当前使用内置关键词匹配模式。后端配置 OPENAI_API_KEY 环境变量后可启用真实 AI。'
        }}
      </p>
    </section>

    <section class="section">
      <h2>关于</h2>
      <div class="about">
        <p>灵犀 · 灵感管理系统</p>
        <p class="version">v2.0.0</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWorkspaceStore } from '@/stores/workspace'

const wsStore = useWorkspaceStore()

const newWsName = ref('')
const aiEnabled = ref(false)

const workspaces = computed(() => wsStore.workspaces)
const currentWsId = computed(() => wsStore.currentWorkspaceId)

const switchWorkspace = (id: string) => {
  wsStore.setCurrentWorkspace(id)
}

const createWorkspace = async () => {
  if (!newWsName.value.trim()) return
  await wsStore.createWorkspace(newWsName.value.trim())
  newWsName.value = ''
}

const checkAiStatus = async () => {
  try {
    const res = await fetch('/api/ai/status')
    const data = await res.json()
    aiEnabled.value = data.enabled
  } catch {
    aiEnabled.value = false
  }
}

onMounted(async () => {
  await wsStore.fetchWorkspaces()
  checkAiStatus()
})
</script>

<style lang="scss" scoped>
.settings-page {
  padding: 24px 20px;

  h1 {
    font-size: 28px;
    font-weight: 600;
    color: #1F2937;
    margin-bottom: 24px;
  }

  .section {
    background: #FFFFFF;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 16px;

    h2 {
      font-size: 14px;
      font-weight: 600;
      color: #6B7280;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  }

  .ws-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 16px;

    .ws-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-radius: 10px;
      cursor: pointer;

      &:hover {
        background: #F9FAFB;
      }

      &.active {
        background: #F3F0FF;
        color: #8B5CF6;
      }

      .check {
        color: #8B5CF6;
        font-weight: 600;
      }
    }
  }

  .ws-create {
    display: flex;
    gap: 8px;

    input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid #E5E7EB;
      border-radius: 10px;
      font-size: 14px;
    }

    button {
      padding: 10px 20px;
      background: #8B5CF6;
      color: #FFFFFF;
      border-radius: 10px;
      font-size: 14px;

      &:disabled {
        background: #D1D5DB;
      }
    }
  }

  .ai-status {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .label {
      font-size: 14px;
      color: #374151;
    }

    .status {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      background: #F3F4F6;
      color: #6B7280;

      &.enabled {
        background: #D1FAE5;
        color: #059669;
      }
    }
  }

  .tip {
    font-size: 13px;
    color: #9CA3AF;
    line-height: 1.6;
  }

  .about {
    text-align: center;
    color: #6B7280;

    p {
      font-size: 14px;
      margin-bottom: 4px;
    }

    .version {
      font-size: 12px;
      color: #9CA3AF;
    }
  }
}
</style>
