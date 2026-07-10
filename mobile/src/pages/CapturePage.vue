<template>
  <div class="capture-page">
    <div class="header">
      <span class="date">{{ currentDate }}</span>
      <div class="workspace-selector" @click="showWsList = !showWsList">
        <span class="current-ws">{{ currentWorkspace?.name || '默认空间' }}</span>
        <span class="arrow">{{ showWsList ? '▲' : '▼' }}</span>
      </div>
    </div>

    <div v-if="showWsList" class="ws-dropdown">
      <div
        v-for="ws in workspaces"
        :key="ws.id"
        class="ws-option"
        :class="{ active: ws.id === currentWorkspaceId }"
        @click="selectWorkspace(ws.id)"
      >
        <span class="ws-name">{{ ws.name }}</span>
        <span v-if="ws.id === currentWorkspaceId" class="check">✓</span>
      </div>
      <div class="ws-divider"></div>
      <div class="ws-create">
        <input v-model="newWsName" placeholder="新建空间..." @keyup.enter="createWorkspace" />
        <button @click="createWorkspace" :disabled="!newWsName.trim()">+</button>
      </div>
    </div>

    <textarea
      ref="inputRef"
      v-model="content"
      class="input-area"
      placeholder="记录此刻的灵感..."
      @input="handleInput"
      @keydown.enter.exact.prevent="handleEnter"
    />

    <div class="toolbar">
      <button class="btn mic" :class="{ recording: isRecording }" @click="toggleVoice">
        {{ isRecording ? '🔴 录音中...' : '🎤 语音' }}
      </button>
      <button class="btn save" :disabled="!content.trim()" @click="saveIdea">
        保存
      </button>
    </div>

    <div v-if="saveResult" class="save-result">
      <div class="result-header">
        <span class="success-icon">✨</span>
        <span class="success-text">已保存</span>
      </div>
      <div v-if="saveResult.category || saveResult.tags?.length" class="ai-analysis">
        <span class="analysis-label">AI分析结果：</span>
        <span v-if="saveResult.category" class="category-tag" :style="{ background: getCatColor(saveResult.category) }">
          🎯 {{ saveResult.category }}
        </span>
        <span v-for="tag in saveResult.tags" :key="tag" class="tag">
          #{{ tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import { useWorkspaceStore } from '@/stores/workspace'
import { CATEGORY_COLORS } from '@shared/constants'

const ideaStore = useIdeaStore()
const wsStore = useWorkspaceStore()

const inputRef = ref<HTMLTextAreaElement>()
const content = ref('')
const isRecording = ref(false)
const showWsList = ref(false)
const saveResult = ref<{ category?: string; tags?: string[] } | null>(null)
const newWsName = ref('')

const workspaces = computed(() => wsStore.workspaces)
const currentWorkspace = computed(() => wsStore.currentWorkspace)
const currentWorkspaceId = computed(() => wsStore.currentWorkspaceId)

const currentDate = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
})

const getCatColor = (cat: string) => CATEGORY_COLORS[cat] || '#6B7280'

let saveTimer: ReturnType<typeof setTimeout> | null = null
let resultTimer: ReturnType<typeof setTimeout> | null = null

const handleInput = () => {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    if (content.value.trim()) saveIdea(true)
  }, 2000)
}

const handleEnter = () => {
  if (content.value.trim()) {
    saveIdea()
  }
}

const saveIdea = async (auto = false) => {
  if (!content.value.trim()) return
  try {
    const result = await ideaStore.addIdea(content.value.trim(), currentWorkspaceId.value)
    if (!auto) {
      content.value = ''
      setTimeout(() => inputRef.value?.focus(), 100)
    }
    saveResult.value = {
      category: result.category,
      tags: result.tags,
    }
    if (resultTimer) clearTimeout(resultTimer)
    resultTimer = setTimeout(() => {
      saveResult.value = null
    }, 3000)
  } catch (e) {
    console.error('Save failed:', e)
  }
}

const selectWorkspace = (id: string) => {
  wsStore.setCurrentWorkspace(id)
  showWsList.value = false
}

const createWorkspace = async () => {
  if (!newWsName.value.trim()) return
  const ws = await wsStore.createWorkspace(newWsName.value.trim())
  newWsName.value = ''
  wsStore.setCurrentWorkspace(ws.id)
  showWsList.value = false
}

const toggleVoice = () => {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    alert('当前浏览器不支持语音识别')
    return
  }
  const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
  if (isRecording.value) {
    isRecording.value = false
    return
  }
  const recognition = new SR()
  recognition.lang = 'zh-CN'
  recognition.continuous = true
  recognition.interimResults = true
  recognition.onresult = (e: any) => {
    let transcript = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      transcript += e.results[i][0].transcript
    }
    content.value += transcript
  }
  recognition.onend = () => {
    isRecording.value = false
  }
  recognition.start()
  isRecording.value = true
}

onMounted(() => {
  wsStore.fetchWorkspaces()
  ideaStore.fetchIdeas()
  inputRef.value?.focus()
})
</script>

<style lang="scss" scoped>
.capture-page {
  min-height: 100vh;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  position: relative;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    color: #6B7280;
    font-size: 14px;

    .workspace-selector {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #8B5CF6;
      font-weight: 500;
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 8px;

      &:hover {
        background: #F3F0FF;
      }

      .arrow {
        font-size: 10px;
        transition: transform 0.2s;
      }
    }
  }

  .ws-dropdown {
    position: absolute;
    top: 60px;
    right: 20px;
    background: #FFFFFF;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    padding: 8px 0;
    min-width: 160px;
    z-index: 100;

    .ws-option {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      cursor: pointer;

      &:hover {
        background: #F9FAFB;
      }

      &.active {
        background: #F3F0FF;

        .ws-name {
          color: #8B5CF6;
        }
      }

      .ws-name {
        font-size: 14px;
        color: #1F2937;
      }

      .check {
        color: #8B5CF6;
        font-weight: 600;
        font-size: 14px;
      }

      .ws-divider {
        height: 1px;
        background: #E5E7EB;
        margin: 8px 0;
      }

      .ws-create {
        display: flex;
        gap: 6px;
        padding: 8px 16px;

        input {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #E5E7EB;
          border-radius: 8px;
          font-size: 13px;
        }

        button {
          padding: 8px 12px;
          background: #8B5CF6;
          color: #FFFFFF;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;

          &:disabled {
            background: #D1D5DB;
          }
        }
      }
    }
  }

  .input-area {
    flex: 1;
    width: 100%;
    font-size: 18px;
    line-height: 1.8;
    resize: none;
    background: transparent;
    color: #1F2937;

    &::placeholder {
      color: #9CA3AF;
    }
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 0;
    border-top: 1px solid #F3F4F6;

    .btn {
      padding: 12px 24px;
      border-radius: 12px;
      font-size: 14px;
      transition: all 0.2s;

      &.mic {
        background: #F3F4F6;
        color: #6B7280;

        &.recording {
          background: #FEE2E2;
          color: #EF4444;
        }
      }

      &.save {
        margin-left: auto;
        background: #8B5CF6;
        color: #FFFFFF;
        font-weight: 500;

        &:disabled {
          background: #D1D5DB;
          cursor: not-allowed;
        }
      }
    }
  }

  .save-result {
    background: #F0FDF4;
    border-radius: 12px;
    padding: 14px 16px;
    margin-top: 12px;
    animation: slideUp 0.3s ease;

    .result-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;

      .success-icon {
        font-size: 18px;
      }

      .success-text {
        font-size: 14px;
        font-weight: 500;
        color: #059669;
      }
    }

    .ai-analysis {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;

      .analysis-label {
        font-size: 13px;
        color: #6B7280;
      }

      .category-tag {
        padding: 4px 10px;
        border-radius: 8px;
        font-size: 12px;
        color: #FFFFFF;
      }

      .tag {
        font-size: 12px;
        color: #8B5CF6;
        background: #F3F0FF;
        padding: 4px 8px;
        border-radius: 6px;
      }
    }
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>