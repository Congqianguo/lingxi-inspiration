<template>
  <div class="graph-page">
    <div class="graph-header">
      <div class="header-left">
        <h1>知识图谱</h1>
        <span class="stats">{{ nodes.length }} 个节点 · {{ edges.length }} 条关联</span>
      </div>
      <div class="header-right">
        <button class="btn" @click="refresh">🔄 刷新</button>
        <button class="btn" @click="resetView">🔍 重置视图</button>
      </div>
    </div>

    <div class="graph-container" ref="containerRef">
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="nodes.length === 0" class="empty">
        <p>暂无灵感数据</p>
        <router-link to="/workspace/default" class="nav-link">前往记录灵感</router-link>
      </div>
      <div v-else-if="!network" class="loading">初始化图谱...</div>
    </div>

    <div v-if="selectedNode" class="node-panel">
      <div class="panel-header">
        <span class="category" :style="{ background: selectedNode.color }">
          {{ selectedNode.category }}
        </span>
        <button class="close" @click="selectedNode = null">×</button>
      </div>
      <p class="node-content">{{ selectedNode.content }}</p>
      <div class="node-tags">
        <span v-for="tag in selectedNode.tags" :key="tag" class="tag">#{{ tag }}</span>
      </div>
      <button class="view-detail" @click="viewDetail(selectedNode.id)">查看详情</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useIdeaStore } from '@/stores/idea'
import { CATEGORY_COLORS } from '@shared/constants'

const router = useRouter()
const ideaStore = useIdeaStore()

const containerRef = ref<HTMLDivElement>()
const loading = ref(true)
const network = ref<any>(null)
const selectedNode = ref<{ id: string; content: string; category: string; tags: string[]; color: string } | null>(null)

interface GraphNode {
  id: string
  label: string
  color: string
  category: string
  content: string
  tags: string[]
}

interface GraphEdge {
  from: string
  to: string
  label: string
}

const nodes = computed<GraphNode[]>(() => {
  return ideaStore.ideas.map(i => ({
    id: i.id,
    label: i.content.substring(0, 20) + (i.content.length > 20 ? '...' : ''),
    color: CATEGORY_COLORS[i.category] || '#6B7280',
    category: i.category,
    content: i.content,
    tags: i.tags,
  }))
})

const edges = computed<GraphEdge[]>(() => {
  const result: GraphEdge[] = []
  ideaStore.ideas.forEach(idea => {
    idea.related_ids.forEach(relatedId => {
      if (idea.id < relatedId) {
        result.push({
          from: idea.id,
          to: relatedId,
          label: '关联',
        })
      }
    })
  })
  return result
})

const initNetwork = async () => {
  if (!containerRef.value) return
  try {
    const { Network } = await import('vis-network/standalone')
    const container = containerRef.value
    const visNodes = {
      color: {
        background: '#FFFFFF',
        border: '#8B5CF6',
        highlight: { border: '#7C3AED' },
      },
      font: { size: 12 },
      shape: 'box',
      margin: 10,
    }
    const visEdges = {
      color: { color: '#D1D5DB', highlight: '#8B5CF6' },
      font: { size: 10 },
      smooth: true,
    }
    const data = {
      nodes: nodes.value.map(n => ({
        id: n.id,
        label: n.label,
        color: { border: n.color, background: '#FFFFFF' },
        title: n.content,
      })),
      edges: edges.value.map(e => ({
        from: e.from,
        to: e.to,
        label: e.label,
      })),
    }
    const options = {
      nodes: visNodes,
      edges: visEdges,
      layout: {
        randomSeed: 42,
      },
      interaction: {
        hover: true,
        tooltipDelay: 100,
      },
    }
    network.value = new Network(container, data, options)
    network.value.on('click', (params: any) => {
      if (params.nodes.length > 0) {
        const nodeId = params.nodes[0]
        const node = nodes.value.find(n => n.id === nodeId)
        if (node) selectedNode.value = node
      } else {
        selectedNode.value = null
      }
    })
  } catch (e) {
    console.error('Failed to init network:', e)
  }
}

const refresh = async () => {
  loading.value = true
  await ideaStore.fetchIdeas()
  loading.value = false
  if (network.value) {
    updateNetworkData()
  }
}

const resetView = () => {
  network.value?.fit({ animation: true })
}

const viewDetail = (id: string) => {
  ideaStore.selectIdea(id)
  router.push('/workspace/default')
}

const updateNetworkData = () => {
  if (!network.value) return
  const data = {
    nodes: nodes.value.map(n => ({
      id: n.id,
      label: n.label,
      color: { border: n.color, background: '#FFFFFF' },
      title: n.content,
    })),
    edges: edges.value.map(e => ({
      from: e.from,
      to: e.to,
      label: e.label,
    })),
  }
  network.value.setData(data)
}

watch([nodes, edges], () => {
  updateNetworkData()
})

onMounted(async () => {
  await ideaStore.fetchIdeas()
  loading.value = false
  await initNetwork()
})

onUnmounted(() => {
  network.value?.destroy()
})
</script>

<style lang="scss" scoped>
.graph-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;

  .graph-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px;
    border-bottom: 1px solid #E5E7EB;
    background: #F9FAFB;

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;

      h1 {
        font-size: 20px;
        font-weight: 600;
        color: #1F2937;
      }

      .stats {
        font-size: 13px;
        color: #9CA3AF;
        background: #FFFFFF;
        padding: 4px 12px;
        border-radius: 12px;
      }
    }

    .header-right {
      display: flex;
      gap: 8px;

      .btn {
        padding: 8px 16px;
        background: #FFFFFF;
        border: 1px solid #E5E7EB;
        border-radius: 8px;
        font-size: 13px;
        color: #374151;

        &:hover {
          border-color: #8B5CF6;
          color: #8B5CF6;
        }
      }
    }
  }

  .graph-container {
    flex: 1;
    position: relative;
    overflow: hidden;

    .loading, .empty {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #9CA3AF;

      p {
        margin-bottom: 12px;
      }

      .nav-link {
        padding: 10px 20px;
        background: #8B5CF6;
        color: #FFFFFF;
        border-radius: 8px;
        font-size: 13px;
        text-decoration: none;
      }
    }
  }

  .node-panel {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #FFFFFF;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    width: 400px;
    border: 1px solid #E5E7EB;

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .category {
        padding: 3px 10px;
        border-radius: 10px;
        font-size: 12px;
        color: #FFFFFF;
      }

      .close {
        font-size: 20px;
        color: #9CA3AF;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    .node-content {
      font-size: 14px;
      line-height: 1.6;
      color: #1F2937;
      margin-bottom: 12px;
      white-space: pre-wrap;
    }

    .node-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 16px;

      .tag {
        font-size: 11px;
        color: #8B5CF6;
        background: #F3F0FF;
        padding: 2px 8px;
        border-radius: 8px;
      }
    }

    .view-detail {
      width: 100%;
      padding: 10px;
      background: #8B5CF6;
      color: #FFFFFF;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
    }
  }
}
</style>
