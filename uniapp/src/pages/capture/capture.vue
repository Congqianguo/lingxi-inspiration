<template>
  <view class="page">
    <view class="nav-bar">
      <view class="nav-left" @click="goBack">
        <text class="nav-icon">×</text>
      </view>
      <view class="nav-right">
        <view class="save-btn" :class="{ disabled: !content.trim() }" @click="saveIdea">
          <text class="save-text">保存</text>
        </view>
      </view>
    </view>

    <view class="input-area">
      <textarea
        v-model="content"
        class="idea-input"
        placeholder="写下你的灵感..."
        placeholder-class="placeholder"
        :maxlength="-1"
        :auto-height="true"
        @input="onInput"
      />
    </view>

    <view v-if="analyzing" class="analyzing-bar">
      <view class="loading-dots">
        <view class="dot"></view>
        <view class="dot"></view>
        <view class="dot"></view>
      </view>
      <text class="analyzing-text">AI正在分析...</text>
    </view>

    <view v-if="aiResult && !analyzing" class="ai-result">
      <view class="result-title">
        <text class="result-icon">✨</text>
        <text class="result-label">AI分析结果</text>
      </view>
      <view class="result-content">
        <view class="category-item">
          <text class="item-label">分类</text>
          <view class="category-tag" :style="{ backgroundColor: getCategoryColor(aiResult.category) }">
            {{ aiResult.category }}
          </view>
        </view>
        <view class="tags-item">
          <text class="item-label">标签</text>
          <view class="tags-list">
            <view v-for="tag in aiResult.tags" :key="tag" class="tag">
              {{ tag }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="quick-actions">
      <view class="action-item" @click="addTag('工作')">
        <text class="action-icon">💼</text>
        <text class="action-text">工作</text>
      </view>
      <view class="action-item" @click="addTag('生活')">
        <text class="action-icon">🏠</text>
        <text class="action-text">生活</text>
      </view>
      <view class="action-item" @click="addTag('创意')">
        <text class="action-icon">🎨</text>
        <text class="action-text">创意</text>
      </view>
      <view class="action-item" @click="addTag('学习')">
        <text class="action-icon">📚</text>
        <text class="action-text">学习</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import { useAIStore } from '@/stores/ai'
import type { AIResponse } from '@/types'

const ideaStore = useIdeaStore()
const aiStore = useAIStore()

const content = ref('')
const analyzing = ref(false)
const aiResult = ref<AIResponse['data'] | null>(null)

const categoryColors: Record<string, string> = {
  '工作': '#DBEAFE',
  '生活': '#D1FAE5',
  '创意': '#FCE7F3',
  '学习': '#FEF3C7',
  '其他': '#E5E7EB'
}

const getCategoryColor = (category: string) => {
  return categoryColors[category] || '#E5E7EB'
}

const onInput = async () => {
  if (content.value.length > 5) {
    analyzeContent()
  }
}

const analyzeContent = async () => {
  if (analyzing.value) return
  analyzing.value = true
  aiResult.value = null
  
  const result = await aiStore.analyzeIdea(content.value)
  if (result.success && result.data) {
    aiResult.value = result.data
  }
  
  analyzing.value = false
}

const addTag = (tag: string) => {
  if (!content.value.includes(tag)) {
    content.value = content.value.trim() ? `${content.value} #${tag}` : `#${tag}`
  }
}

const saveIdea = async () => {
  if (!content.value.trim()) return
  
  try {
    await ideaStore.addIdea(content.value)
    uni.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1000)
  } catch (error) {
    uni.showToast({ title: '保存失败', icon: 'error' })
  }
}

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $card-bg;
  display: flex;
  flex-direction: column;
}

.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-md $spacing-lg;
  padding-top: calc(var(--status-bar-height) + #{$spacing-md});
  background: $card-bg;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-left {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .nav-icon {
    font-size: 48rpx;
    color: $text-secondary;
  }
  
  &:active {
    opacity: 0.6;
  }
}

.nav-right {
  .save-btn {
    padding: $spacing-sm $spacing-lg;
    background: $primary-color;
    border-radius: $radius-md;
    
    &.disabled {
      background: $border-color;
    }
    
    .save-text {
      color: #FFFFFF;
      font-size: 28rpx;
      font-weight: 500;
    }
    
    &:active {
      opacity: 0.8;
    }
  }
}

.input-area {
  flex: 1;
  padding: $spacing-lg;
}

.idea-input {
  width: 100%;
  min-height: 600rpx;
  font-size: 32rpx;
  line-height: 1.8;
  color: $text-primary;
  background: transparent;
  
  &::placeholder {
    color: $text-muted;
  }
}

.placeholder {
  color: $text-muted;
}

.analyzing-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;
  padding: $spacing-md;
  background: $bg-color;
}

.loading-dots {
  display: flex;
  gap: 8rpx;
  
  .dot {
    width: 12rpx;
    height: 12rpx;
    background: $primary-color;
    border-radius: 50%;
    animation: bounce 1.4s infinite ease-in-out both;
    
    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
  }
}

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

.analyzing-text {
  font-size: 26rpx;
  color: $text-secondary;
}

.ai-result {
  padding: $spacing-lg;
  background: $bg-color;
  border-top: 2rpx solid $border-color;
  
  .result-title {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    margin-bottom: $spacing-md;
    
    .result-icon {
      font-size: 32rpx;
    }
    
    .result-label {
      font-size: 28rpx;
      font-weight: 600;
      color: $text-primary;
    }
  }
  
  .result-content {
    .category-item {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      margin-bottom: $spacing-md;
      
      .item-label {
        font-size: 26rpx;
        color: $text-muted;
        width: 80rpx;
      }
      
      .category-tag {
        font-size: 24rpx;
        padding: 6rpx 20rpx;
        border-radius: 20rpx;
        color: $text-secondary;
      }
    }
    
    .tags-item {
      display: flex;
      align-items: flex-start;
      gap: $spacing-md;
      
      .item-label {
        font-size: 26rpx;
        color: $text-muted;
        width: 80rpx;
        flex-shrink: 0;
      }
      
      .tags-list {
        display: flex;
        flex-wrap: wrap;
        gap: $spacing-xs;
        
        .tag {
          font-size: 24rpx;
          padding: 6rpx 20rpx;
          border-radius: 20rpx;
          color: $text-secondary;
          background: $card-bg;
        }
      }
    }
  }
}

.quick-actions {
  display: flex;
  justify-content: space-around;
  padding: $spacing-lg;
  padding-bottom: calc(env(safe-area-inset-bottom) + #{$spacing-lg});
  background: $card-bg;
  border-top: 2rpx solid $border-color;
  
  .action-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $spacing-xs;
    
    .action-icon {
      font-size: 48rpx;
    }
    
    .action-text {
      font-size: 24rpx;
      color: $text-secondary;
    }
    
    &:active {
      opacity: 0.6;
    }
  }
}
</style>