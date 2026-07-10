<template>
  <div class="detail-panel">
    <div class="panel-header">
      <div class="header-left">
        <span class="category" :style="{ background: getCatColor(idea?.category || '') }">
          {{ idea?.category || '未分类' }}
        </span>
        <span class="time">{{ formatTime(idea?.created_at || '') }}</span>
      </div>
      <div class="header-right">
        <button class="icon-btn" @click="isEditing = !isEditing">
          {{ isEditing ? '✓' : '✏️' }}
        </button>
        <button class="icon-btn delete" @click="showDeleteConfirm = true">🗑️</button>
        <button class="icon-btn close" @click="closePanel">×</button>
      </div>
    </div>

    <div class="panel-body">
      <div v-if="!isEditing" class="content-view">
        <p class="content-text">{{ idea?.content }}</p>
      </div>
      <div v-else class="content-edit">
        <TiptapEditor ref="editorRef" v-model="editContent" />
      </div>

      <div class="section">
        <div class="section-title">标签</div>
        <div class="tags-row">
          <span v-for="tag in idea?.tags || []" :key="tag" class="tag">
            #{{ tag }}
          </span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">AI 分析</div>
        <div class="ai-section">
          <button
            class="ai-btn"
            :disabled="analyzing"
            @click="runAnalyze"
          >
            {{ analyzing ? '分析中...' : '🔍 重新分析' }}
          </button>
          <p class="ai-tip">
            {{ aiEnabled ? 'AI 服务已启用，点击可重新分析分类和标签。' : '当前使用关键词匹配模式。配置后端 OPENAI_API_KEY 可启用智能分析。' }}
          </p>
        </div>
      </div>

      <div class="section">
        <div class="section-title">生成内容</div>
        <div class="generate-actions">
          <button class="gen-btn" @click="generate('article')">📝 文章</button>
          <button class="gen-btn" @click="generate('outline')">📋 大纲</button>
          <button class="gen-btn" @click="generate('mindmap')">🧠 导图</button>
          <button class="gen-btn" @click="generate('todo')">✅ 待办</button>
        </div>
        <div v-if="generatedContent" class="generated-box">
          <div class="generated-header">
            <button class="import-btn" @click="importToEditor">📥 导入到编辑器</button>
          </div>
          <pre>{{ generatedContent }}</pre>
        </div>
      </div>
    </div>

    <ConfirmDialog
      :visible="showDeleteConfirm"
      title="确认删除"
      message="确定要删除这条灵感吗？此操作不可撤销。"
      @confirm="confirmDelete"
      @cancel="showDeleteConfirm = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import { aiApi } from '@shared/api'
import { CATEGORY_COLORS } from '@shared/constants'
import TiptapEditor from './TiptapEditor.vue'
import ConfirmDialog from './ConfirmDialog.vue'

const ideaStore = useIdeaStore()

const idea = computed(() => ideaStore.selectedIdea)
const isEditing = ref(false)
const editContent = ref('')
const analyzing = ref(false)
const generatedContent = ref('')
const aiEnabled = ref(false)
const showDeleteConfirm = ref(false)

const getCatColor = (cat: string) => CATEGORY_COLORS[cat] || '#6B7280'

const formatTime = (t: string) => {
  if (!t) return ''
  const d = new Date(t)
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

watch(idea, (val) => {
  if (val) {
    editContent.value = val.content
    isEditing.value = false
    generatedContent.value = ''
  }
})

watch(isEditing, (newVal, oldVal) => {
  if (oldVal && !newVal) {
    saveEdit()
  }
})

const closePanel = () => {
  ideaStore.selectIdea(null)
}

const saveEdit = async () => {
  if (!idea.value || editContent.value === idea.value.content) {
    isEditing.value = false
    return
  }
  try {
    await ideaStore.updateIdea(idea.value.id, { content: editContent.value })
    isEditing.value = false
  } catch (e) {
    console.error('Update failed:', e)
  }
}

const handleDelete = () => {
  showDeleteConfirm.value = true
}

const confirmDelete = async () => {
  showDeleteConfirm.value = false
  if (!idea.value) return
  await ideaStore.deleteIdea(idea.value.id)
}

const runAnalyze = async () => {
  if (!idea.value || analyzing.value) return
  analyzing.value = true
  try {
    const result = await aiApi.analyze(idea.value.content)
    if (result.success && result.data) {
      await ideaStore.updateIdea(idea.value.id, {
        category: result.data.category,
        tags: result.data.tags,
      })
    }
  } catch (e) {
    console.error('Analyze failed:', e)
  } finally {
    analyzing.value = false
  }
}

const generate = async (type: string) => {
  if (!idea.value) return
  try {
    const fn = {
      article: aiApi.generateArticle,
      outline: aiApi.generateOutline,
      mindmap: aiApi.generateMindmap,
      todo: aiApi.generateTodo,
    }[type as keyof typeof aiApi]
    if (fn) {
      generatedContent.value = '生成中...'
      const result = await fn([idea.value.id])
      generatedContent.value = result
    }
  } catch (e) {
    console.error('Generate failed:', e)
    generatedContent.value = '生成失败'
  }
}

const importToEditor = async () => {
  if (!generatedContent.value) return
  import('marked').then(({ default: marked }) => {
    const html = marked.parse(generatedContent.value) as string
    editContent.value = html
  })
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

checkAiStatus()
</script>

<style lang="scss" scoped>
.detail-panel {
  width: 400px;
  background: #FFFFFF;
  border-left: 1px solid #E5E7EB;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid #F3F4F6;

    .header-left {
      display: flex;
      align-items: center;
      gap: 10px;

      .category {
        padding: 3px 10px;
        border-radius: 10px;
        font-size: 12px;
        color: #FFFFFF;
      }

      .time {
        font-size: 12px;
        color: #9CA3AF;
      }
    }

    .header-right {
      display: flex;
      gap: 4px;

      .icon-btn {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: #6B7280;

        &:hover {
          background: #F3F4F6;
        }

        &.delete:hover {
          background: #FEE2E2;
          color: #EF4444;
        }

        &.close {
          font-size: 20px;
        }
      }
    }
  }

  .panel-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px;

    .content-view {
      margin-bottom: 24px;

      .content-text {
        font-size: 15px;
        line-height: 1.8;
        color: #1F2937;
        white-space: pre-wrap;
      }
    }

    .content-edit {
      margin-bottom: 24px;
    }

    .section {
      margin-bottom: 24px;

      .section-title {
        font-size: 12px;
        font-weight: 600;
        color: #9CA3AF;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 10px;
      }

      .tags-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;

        .tag {
          font-size: 12px;
          color: #8B5CF6;
          background: #F3F0FF;
          padding: 3px 10px;
          border-radius: 10px;
        }
      }

      .ai-section {
        .ai-btn {
          width: 100%;
          padding: 10px;
          background: #F3F0FF;
          color: #8B5CF6;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 8px;

          &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }
        }

        .ai-tip {
          font-size: 12px;
          color: #9CA3AF;
          line-height: 1.5;
        }
      }

      .generate-actions {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        margin-bottom: 12px;

        .gen-btn {
          padding: 10px;
          background: #F9FAFB;
          border: 1px solid #E5E7EB;
          border-radius: 8px;
          font-size: 12px;
          color: #374151;

          &:hover {
            border-color: #8B5CF6;
            color: #8B5CF6;
            background: #FAF8FF;
          }
        }
      }

      .generated-box {
        background: #F9FAFB;
        border-radius: 8px;
        padding: 12px;
        max-height: 300px;
        overflow-y: auto;

        .generated-header {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 8px;

          .import-btn {
            padding: 4px 10px;
            background: #8B5CF6;
            color: #FFFFFF;
            border-radius: 6px;
            font-size: 11px;
          }
        }

        pre {
          font-family: inherit;
          font-size: 13px;
          line-height: 1.6;
          color: #374151;
          white-space: pre-wrap;
        }
      }
    }
  }
}
</style>
