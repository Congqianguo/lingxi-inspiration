<template>
  <view class="page">
    <view class="header">
      <text class="title">整理</text>
      <text class="subtitle">AI帮你梳理灵感</text>
    </view>

    <view class="tabs">
      <view 
        v-for="tab in tabs" 
        :key="tab.key" 
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="tab.count > 0" class="tab-badge">{{ tab.count }}</view>
      </view>
    </view>

    <view class="content">
      <view v-if="loading" class="loading">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="filteredIdeas.length === 0" class="empty-state">
        <view class="empty-icon">📂</view>
        <text class="empty-title">暂无内容</text>
      </view>

      <view v-else class="idea-grid">
        <view 
          v-for="idea in filteredIdeas" 
          :key="idea.id" 
          class="idea-card"
          :class="{ selected: selectedIds.includes(idea.id) }"
          @click="toggleSelect(idea.id)"
          @longpress="showIdea(idea)"
        >
          <view class="card-header">
            <view class="category-tag" :style="{ backgroundColor: getCategoryColor(idea.category) }">
              {{ idea.category }}
            </view>
            <view v-if="selectedIds.includes(idea.id)" class="check-mark">✓</view>
          </view>
          <text class="card-content">{{ idea.content }}</text>
          <text class="card-time">{{ formatTime(idea.created_at) }}</text>
        </view>
      </view>
    </view>

    <view v-if="selectedIds.length > 0" class="selection-bar">
      <view class="selection-info">
        <text class="selected-count">{{ selectedIds.length }} 已选</text>
      </view>
      <view class="selection-actions">
        <view class="action-btn" @click="clearSelection">取消</view>
        <view class="action-btn primary" @click="goToGenerate">生成内容</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import type { Idea } from '@/types'

const ideaStore = useIdeaStore()
const activeTab = ref('all')
const selectedIds = ref<string[]>([])
const loading = ref(false)

const categories = [
  { id: '工作', name: '工作', color: '#DBEAFE' },
  { id: '生活', name: '生活', color: '#D1FAE5' },
  { id: '创意', name: '创意', color: '#FCE7F3' },
  { id: '学习', name: '学习', color: '#FEF3C7' },
  { id: '其他', name: '其他', color: '#E5E7EB' }
]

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

const tabs = computed(() => {
  const allCount = ideaStore.sortedIdeas.length
  const categoryCounts = categories.map(cat => ({
    key: cat.id,
    label: cat.name,
    count: ideaStore.sortedIdeas.filter(i => i.category === cat.id).length
  }))
  return [{ key: 'all', label: '全部', count: allCount }, ...categoryCounts]
})

const filteredIdeas = computed(() => {
  if (activeTab.value === 'all') {
    return ideaStore.sortedIdeas
  }
  return ideaStore.sortedIdeas.filter(i => i.category === activeTab.value)
})

const formatTime = (dateStr: string) => {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const toggleSelect = (id: string) => {
  const index = selectedIds.value.indexOf(id)
  if (index === -1) {
    selectedIds.value.push(id)
  } else {
    selectedIds.value.splice(index, 1)
  }
}

const clearSelection = () => {
  selectedIds.value = []
}

const goToGenerate = () => {
  if (selectedIds.value.length > 0) {
    uni.navigateTo({ 
      url: `/pages/generate/generate?ids=${selectedIds.value.join(',')}` 
    })
    selectedIds.value = []
  }
}

const showIdea = (idea: Idea) => {
  uni.showModal({
    title: idea.category,
    content: idea.content,
    showCancel: false
  })
}

const fetchData = async () => {
  loading.value = true
  await ideaStore.fetchIdeas()
  loading.value = false
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $bg-color;
  padding-bottom: 200rpx;
}

.header {
  background: $card-bg;
  padding: $spacing-xl $spacing-lg;
  padding-top: calc(var(--status-bar-height) + #{$spacing-xl});
  
  .title {
    font-size: 48rpx;
    font-weight: 700;
    color: $text-primary;
    display: block;
  }
  
  .subtitle {
    font-size: 28rpx;
    color: $text-muted;
    margin-top: $spacing-xs;
    display: block;
  }
}

.tabs {
  display: flex;
  background: $card-bg;
  padding: $spacing-md $spacing-lg;
  gap: $spacing-sm;
  overflow-x: auto;
  border-bottom: 2rpx solid $border-color;
  
  &::-webkit-scrollbar {
    display: none;
  }
  
  .tab-item {
    display: flex;
    align-items: center;
    gap: $spacing-xs;
    padding: $spacing-sm $spacing-md;
    background: $bg-color;
    border-radius: $radius-md;
    white-space: nowrap;
    flex-shrink: 0;
    
    &.active {
      background: $primary-color;
      
      .tab-text {
        color: #FFFFFF;
      }
      
      .tab-badge {
        background: rgba(255, 255, 255, 0.3);
        color: #FFFFFF;
      }
    }
    
    .tab-text {
      font-size: 26rpx;
      color: $text-secondary;
    }
    
    .tab-badge {
      font-size: 20rpx;
      padding: 2rpx 12rpx;
      background: $border-color;
      color: $text-secondary;
      border-radius: 20rpx;
    }
    
    &:active {
      opacity: 0.8;
    }
  }
}

.content {
  padding: $spacing-md;
}

.loading {
  text-align: center;
  padding: $spacing-xl;
}

.loading-text {
  color: $text-muted;
  font-size: 28rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl * 2;
  
  .empty-icon {
    font-size: 100rpx;
    margin-bottom: $spacing-lg;
  }
  
  .empty-title {
    font-size: 32rpx;
    color: $text-muted;
  }
}

.idea-grid {
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.idea-card {
  background: $card-bg;
  border-radius: $radius-md;
  padding: $spacing-md;
  box-shadow: $shadow-sm;
  border: 2rpx solid transparent;
  
  &.selected {
    border-color: $primary-color;
    background: rgba(139, 92, 246, 0.05);
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-sm;
    
    .category-tag {
      font-size: 22rpx;
      padding: 4rpx 16rpx;
      border-radius: 20rpx;
      color: $text-secondary;
    }
    
    .check-mark {
      width: 40rpx;
      height: 40rpx;
      background: $primary-color;
      border-radius: 50%;
      color: #FFFFFF;
      font-size: 24rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
  
  .card-content {
    font-size: 28rpx;
    color: $text-primary;
    line-height: 1.6;
    display: block;
    margin-bottom: $spacing-sm;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .card-time {
    font-size: 22rpx;
    color: $text-muted;
  }
  
  &:active {
    opacity: 0.8;
  }
}

.selection-bar {
  position: fixed;
  bottom: 180rpx;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-md $spacing-lg;
  background: $card-bg;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
  
  .selection-info {
    .selected-count {
      font-size: 28rpx;
      color: $text-primary;
      font-weight: 500;
    }
  }
  
  .selection-actions {
    display: flex;
    gap: $spacing-md;
    
    .action-btn {
      padding: $spacing-sm $spacing-lg;
      border-radius: $radius-md;
      font-size: 26rpx;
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
}
</style>