<template>
  <div class="workspace-page">
    <div class="welcome" v-if="!ideaStore.selectedId">
      <div class="welcome-inner">
        <h1>灵犀</h1>
        <p>选择或创建一条灵感开始编辑</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useIdeaStore } from '@/stores/idea'

const ideaStore = useIdeaStore()
</script>

<style lang="scss" scoped>
.workspace-page {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;

  .welcome {
    text-align: center;
    color: #9CA3AF;

    h1 {
      font-size: 42px;
      color: #8B5CF6;
      margin-bottom: 12px;
    }

    p {
      font-size: 16px;
    }
  }
}
</style>
