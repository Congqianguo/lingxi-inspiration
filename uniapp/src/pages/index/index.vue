<template>
  <view class="page">
    <view class="header">
      <view class="header-content">
        <text class="title">灵犀</text>
        <text class="subtitle">捕捉每一个灵感</text>
      </view>
      <view class="stats">
        <text class="stat-number">{{ ideas.length }}</text>
        <text class="stat-label">条灵感</text>
      </view>
    </view>

    <view class="content">
      <view v-if="loading" class="loading">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="ideas.length === 0" class="empty-state">
        <view class="empty-icon">💡</view>
        <text class="empty-title">还没有灵感</text>
        <text class="empty-desc">记录下你的第一个想法吧</text>
      </view>

      <view v-else class="idea-list">
        <view 
          v-for="idea in ideas" 
          :key="idea.id" 
          class="idea-card"
          @click="showIdea(idea)"
        >
          <view class="idea-tags">
            <view class="tag" :style="{ backgroundColor: getCategoryColor(idea.category) }">
              {{ idea.category }}
            </view>
            <view v-for="tag in idea.tags.slice(0, 2)" :key="tag" class="tag tag-sm">
              {{ tag }}
            </view>
          </view>
          <text class="idea-content">{{ idea.content }}</text>
          <text class="idea-time">{{ formatTime(idea.created_at) }}</text>
        </view>
      </view>
    </view>

    <view class="fab-button" @click="goToCapture">
      <text class="fab-icon">+</text>
    </view>

    <view v-if="showDetail" class="modal" @click="closeDetail">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <view class="modal-tags">
            <view class="tag" :style="{ backgroundColor: getCategoryColor(selectedIdea?.category || '') }">
              {{ selectedIdea?.category }}
            </view>
            <view v-for="tag in selectedIdea?.tags" :key="tag" class="tag tag-sm">
              {{ tag }}
            </view>
          </view>
          <text class="modal-time">{{ formatTime(selectedIdea?.created_at || '') }}</text>
        </view>
        <text class="modal-content-text">{{ selectedIdea?.content }}</text>
        <view class="modal-actions">
          <view class="action-btn" @click="editIdea">编辑</view>
          <view class="action-btn action-btn-danger" @click="deleteCurrentIdea">删除</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useIdeaStore } from '@/stores/idea'
import type { Idea } from '@/types'

const ideaStore = useIdeaStore()
const ideas = ref<Idea[]>([])
const loading = ref(false)
const showDetail = ref(false)
const selectedIdea = ref<Idea | null>(null)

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

const formatTime = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
  
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const fetchData = async () => {
  loading.value = true
  await ideaStore.fetchIdeas()
  ideas.value = ideaStore.sortedIdeas
  loading.value = false
}

const goToCapture = () => {
  uni.navigateTo({ url: '/pages/capture/capture' })
}

const showIdea = (idea: Idea) => {
  selectedIdea.value = idea
  showDetail.value = true
}

const closeDetail = () => {
  showDetail.value = false
  selectedIdea.value = null
}

const editIdea = () => {
  closeDetail()
}

const deleteCurrentIdea = async () => {
  if (selectedIdea.value) {
    await ideaStore.deleteIdea(selectedIdea.value.id)
    closeDetail()
    fetchData()
  }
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
  padding-bottom: 180rpx;
}

.header {
  background: linear-gradient(135deg, $primary-color 0%, $primary-light 100%);
  padding: $spacing-xl $spacing-lg;
  padding-top: calc(var(--status-bar-height) + #{$spacing-xl});
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-content {
  .title {
    font-size: 56rpx;
    font-weight: 700;
    color: #FFFFFF;
    display: block;
  }
  .subtitle {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
    margin-top: $spacing-xs;
    display: block;
  }
}

.stats {
  text-align: center;
  background: rgba(255, 255, 255, 0.2);
  padding: $spacing-sm $spacing-md;
  border-radius: $radius-md;
  
  .stat-number {
    font-size: 40rpx;
    font-weight: 700;
    color: #FFFFFF;
    display: block;
  }
  .stat-label {
    font-size: 22rpx;
    color: rgba(255, 255, 255, 0.8);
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
    font-size: 120rpx;
    margin-bottom: $spacing-lg;
  }
  
  .empty-title {
    font-size: 36rpx;
    font-weight: 600;
    color: $text-primary;
    margin-bottom: $spacing-sm;
  }
  
  .empty-desc {
    font-size: 28rpx;
    color: $text-muted;
  }
}

.idea-list {
  .idea-card {
    background: $card-bg;
    border-radius: $radius-md;
    padding: $spacing-md;
    margin-bottom: $spacing-md;
    box-shadow: $shadow-sm;
    
    &:active {
      opacity: 0.8;
    }
  }
  
  .idea-tags {
    display: flex;
    gap: $spacing-xs;
    margin-bottom: $spacing-sm;
    
    .tag {
      font-size: 22rpx;
      padding: 4rpx 16rpx;
      border-radius: 20rpx;
      color: $text-secondary;
      
      &.tag-sm {
        background: $bg-color;
      }
    }
  }
  
  .idea-content {
    font-size: 30rpx;
    color: $text-primary;
    line-height: 1.6;
    display: block;
    margin-bottom: $spacing-sm;
  }
  
  .idea-time {
    font-size: 24rpx;
    color: $text-muted;
  }
}

.fab-button {
  position: fixed;
  right: $spacing-lg;
  bottom: 200rpx;
  width: 120rpx;
  height: 120rpx;
  background: $primary-color;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(139, 92, 246, 0.4);
  
  &:active {
    transform: scale(0.95);
  }
  
  .fab-icon {
    font-size: 56rpx;
    color: #FFFFFF;
    font-weight: 300;
  }
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.modal-content {
  background: $card-bg;
  width: 100%;
  border-radius: $radius-lg $radius-lg 0 0;
  padding: $spacing-xl $spacing-lg;
  padding-bottom: calc(env(safe-area-inset-bottom) + #{$spacing-xl});
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: $spacing-lg;
  }
  
  .modal-tags {
    display: flex;
    gap: $spacing-xs;
    flex-wrap: wrap;
    
    .tag {
      font-size: 24rpx;
      padding: 6rpx 20rpx;
      border-radius: 20rpx;
      color: $text-secondary;
      
      &.tag-sm {
        background: $bg-color;
      }
    }
  }
  
  .modal-time {
    font-size: 24rpx;
    color: $text-muted;
  }
  
  .modal-content-text {
    font-size: 32rpx;
    line-height: 1.8;
    color: $text-primary;
    display: block;
    margin-bottom: $spacing-xl;
  }
  
  .modal-actions {
    display: flex;
    gap: $spacing-md;
    
    .action-btn {
      flex: 1;
      padding: $spacing-md;
      text-align: center;
      border-radius: $radius-md;
      font-size: 30rpx;
      background: $bg-color;
      color: $text-primary;
      
      &.action-btn-danger {
        background: #FEF2F2;
        color: #EF4444;
      }
      
      &:active {
        opacity: 0.8;
      }
    }
  }
}
</style>