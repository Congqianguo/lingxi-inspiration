<template>
  <div class="tab-bar">
    <router-link to="/capture" class="tab-item capture-btn">
      <span class="plus">+</span>
    </router-link>
    <div class="tabs">
      <router-link to="/timeline" class="tab-item">
        <span class="icon">📝</span>
        <span class="label">时间线</span>
      </router-link>
      <router-link to="/settings" class="tab-item">
        <span class="icon">⚙️</span>
        <span class="label">设置</span>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #FFFFFF;
  border-top: 1px solid #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  z-index: 100;

  .capture-btn {
    position: absolute;
    left: 50%;
    top: -24px;
    transform: translateX(-50%);
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: #8B5CF6;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
    font-size: 28px;
    font-weight: 300;
    text-decoration: none;
  }

  .tabs {
    display: flex;
    width: 100%;
    justify-content: space-between;
    padding: 0 24px;
  }

  .tab-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    color: #9CA3AF;
    text-decoration: none;
    font-size: 12px;

    .icon {
      font-size: 20px;
    }

    &.router-link-active {
      color: #8B5CF6;
    }
  }
}
</style>
