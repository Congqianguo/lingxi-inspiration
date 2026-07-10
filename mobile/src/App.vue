<template>
  <div class="app">
    <router-view />
    <TabBar v-if="showTabBar" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TabBar from '@/components/TabBar.vue'

const route = useRoute()
const showTabBar = computed(() => route.meta.showTabBar !== false)
</script>

<style lang="scss">
.app {
  min-height: 100vh;
  background: #F3F4F6;
  padding-bottom: 70px;
}
</style>
