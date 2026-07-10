<template>
  <view class="page">
    <view class="header">
      <view class="header-left" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="title">内容产出</text>
      <view class="header-right"></view>
    </view>

    <view v-if="ideaIds.length === 0" class="no-selection">
      <view class="no-selection-icon">📝</view>
      <text class="no-selection-title">请先选择灵感</text>
      <text class="no-selection-desc">在整理页面选择相关灵感，即可生成内容</text>
      <view class="btn-primary" @click="goToOrganize">去选择</view>
    </view>

    <view v-else>
      <view class="selected-ideas">
        <text class="section-title">已选灵感 ({{ ideaIds.length }})</text>
        <view class="idea-list">
          <view v-for="idea in selectedIdeas" :key="idea.id" class="idea-item">
            <text class="idea-content">{{ idea.content }}</text>
          </view>
        </view>
      </view>

      <view class="generate-options">
        <text class="section-title">生成类型</text>
        <view class="options-grid">
          <view 
            v-for="option in generateOptions" 
            :key="option.type" 
            class="option-card"
            :class="{ active: selectedType === option.type }"
            @click="selectedType = option.type"
          >
            <text class="option-icon">{{ option.icon }}</text>
            <text class="option-title">{{ option.title }}</text>
            <text class="option-desc">{{ option.desc }}</text>
          </view>
        </view>
      </view>

      <view class="generate-btn-container">
        <view 
          class="generate-btn" 
          :class="{ disabled: generating }" 
          @click="generateContent"
        >
          <view v-if="generating" class="loading-spinner"></view>
          <text class="generate-btn-text">{{ generating ? '生成中...' : '生成内容' }}</text>
        </view>
      </view>

      <view v-if="generatedContent" class="result-section">
        <text class="section-title">生成结果</text>
        <view class="result-card">
          <text class="result-content">{{ generatedContent }}</text>
        </view>
        <view class="result-actions">
          <view class="action-btn" @click="copyContent">复制</view>
          <view class="action-btn primary" @click="saveContent">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import { useAIStore } from '@/stores/ai'
import type { Idea } from '@/types'

const ideaStore = useIdeaStore()
const aiStore = useAIStore()

const ideaIds = ref<string[]>([])
const selectedType = ref<'article' | 'mindmap' | 'todo'>('article')
const generating = ref(false)
const generatedContent = ref('')

const generateOptions = [
  { type: 'article', icon: '📄', title: '文章', desc: '生成完整文章' },
  { type: 'mindmap', icon: '🧠', title: '思维导图', desc: '梳理思路结构' },
  { type: 'todo', icon: '✅', title: '待办清单', desc: '整理行动计划' }
]

const selectedIdeas = computed(() => {
  return ideaIds.value.map(id => ideaStore.ideas.find(i => i.id === id)).filter(Boolean) as Idea[]
})

const generateContent = async () => {
  if (generating.value || ideaIds.value.length === 0) return
  
  generating.value = true
  generatedContent.value = ''
  
  try {
    let content = ''
    switch (selectedType.value) {
      case 'article':
        content = await aiStore.generateArticle(ideaIds.value)
        break
      case 'mindmap':
        content = await aiStore.generateMindmap(ideaIds.value)
        break
      case 'todo':
        content = await aiStore.generateTodo(ideaIds.value)
        break
    }
    generatedContent.value = content
    uni.showToast({ title: '生成成功', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '生成失败', icon: 'error' })
    console.error('Generation failed:', error)
  } finally {
    generating.value = false
  }
}

const copyContent = () => {
  uni.setClipboardData({
    data: generatedContent.value,
    success: () => {
      uni.showToast({ title: '已复制', icon: 'success' })
    }
  })
}

const saveContent = () => {
  uni.showToast({ title: '保存成功', icon: 'success' })
}

const goBack = () => {
  uni.navigateBack()
}

const goToOrganize = () => {
  uni.switchTab({ url: '/pages/organize/organize' })
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const options = currentPage.options || {}
  
  if (options.ids) {
    ideaIds.value = options.ids.split(',')
  }
  
  ideaStore.fetchIdeas()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $bg-color;
  padding-bottom: 180rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-md $spacing-lg;
  padding-top: calc(var(--status-bar-height) + #{$spacing-md});
  background: $card-bg;
  
  .header-left, .header-right {
    width: 80rpx;
  }
  
  .back-icon {
    font-size: 40rpx;
    color: $text-primary;
  }
  
  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: $text-primary;
  }
}

.no-selection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl * 3;
  
  .no-selection-icon {
    font-size: 120rpx;
    margin-bottom: $spacing-lg;
  }
  
  .no-selection-title {
    font-size: 36rpx;
    font-weight: 600;
    color: $text-primary;
    margin-bottom: $spacing-sm;
  }
  
  .no-selection-desc {
    font-size: 28rpx;
    color: $text-muted;
    margin-bottom: $spacing-xl;
  }
  
  .btn-primary {
    padding: $spacing-md $spacing-xl;
    font-size: 30rpx;
    background: $primary-color;
    color: #FFFFFF;
    border-radius: $radius-md;
    text-align: center;
  }
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-md;
  display: block;
}

.selected-ideas {
  padding: $spacing-md $spacing-lg;
}

.idea-list {
  background: $card-bg;
  border-radius: $radius-md;
  padding: $spacing-sm;
  
  .idea-item {
    padding: $spacing-sm;
    border-bottom: 2rpx solid $border-color;
    
    &:last-child {
      border-bottom: none;
    }
    
    .idea-content {
      font-size: 26rpx;
      color: $text-secondary;
      line-height: 1.5;
    }
  }
}

.generate-options {
  padding: $spacing-md $spacing-lg;
}

.options-grid {
  display: flex;
  gap: $spacing-md;
}

.option-card {
  flex: 1;
  background: $card-bg;
  border-radius: $radius-md;
  padding: $spacing-md;
  text-align: center;
  border: 2rpx solid transparent;
  
  &.active {
    border-color: $primary-color;
    background: rgba(139, 92, 246, 0.05);
  }
  
  .option-icon {
    font-size: 48rpx;
    display: block;
    margin-bottom: $spacing-sm;
  }
  
  .option-title {
    font-size: 28rpx;
    font-weight: 500;
    color: $text-primary;
    display: block;
    margin-bottom: 4rpx;
  }
  
  .option-desc {
    font-size: 22rpx;
    color: $text-muted;
    display: block;
  }
  
  &:active {
    opacity: 0.8;
  }
}

.generate-btn-container {
  padding: $spacing-lg;
}

.generate-btn {
  background: $primary-color;
  padding: $spacing-lg;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;
  
  &.disabled {
    opacity: 0.6;
  }
  
  .loading-spinner {
    width: 36rpx;
    height: 36rpx;
    border: 4rpx solid rgba(255, 255, 255, 0.3);
    border-top-color: #FFFFFF;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .generate-btn-text {
    font-size: 32rpx;
    font-weight: 500;
    color: #FFFFFF;
  }
  
  &:active {
    opacity: 0.8;
  }
}

.result-section {
  padding: $spacing-md $spacing-lg;
}

.result-card {
  background: $card-bg;
  border-radius: $radius-md;
  padding: $spacing-md;
  margin-bottom: $spacing-md;
  
  .result-content {
    font-size: 28rpx;
    line-height: 1.8;
    color: $text-primary;
    white-space: pre-wrap;
  }
}

.result-actions {
  display: flex;
  gap: $spacing-md;
  
  .action-btn {
    flex: 1;
    padding: $spacing-md;
    text-align: center;
    border-radius: $radius-md;
    font-size: 28rpx;
    background: $bg-color;
    color: $text-secondary;
    
    &.primary {
      background: $primary-color;
      color: #FFFFFF;
    }
    
    &:active {
      opacity: 0.8;
    }
  }
}
</style>