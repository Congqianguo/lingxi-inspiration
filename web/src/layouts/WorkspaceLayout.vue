<template>
  <div class="workspace-layout">
    <SidebarNav />
    <div class="main-area">
      <IdeaListPanel />
      <DetailPanel v-if="selectedIdeaId" />
    </div>
  </div>
</template>

<script setup lang="ts">
import SidebarNav from '@/components/SidebarNav.vue'
import IdeaListPanel from '@/components/IdeaListPanel.vue'
import DetailPanel from '@/components/DetailPanel.vue'
import { useIdeaStore } from '@/stores/idea'
import { computed } from 'vue'

const ideaStore = useIdeaStore()
const selectedIdeaId = computed(() => ideaStore.selectedId)
</script>

<style lang="scss" scoped>
.workspace-layout {
  display: flex;
  height: 100vh;
  width: 100vw;

  .main-area {
    flex: 1;
    display: flex;
    min-width: 0;
  }
}
</style>
