import { ref, onUnmounted } from 'vue'
import type { WebSocketMessageType } from '@shared/types'

let singleton: ReturnType<typeof createWsManager> | null = null

type MessageHandler = (data: any) => void

function createWsManager() {
  const ws = ref<WebSocket | null>(null)
  const connected = ref(false)
  const handlers = new Map<string, Set<MessageHandler>>()
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let hasConnected = false

  const connect = () => {
    if (typeof window === 'undefined') return
    if (ws.value && ws.value.readyState === WebSocket.OPEN) return
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const url = `${proto}://${window.location.host}/ws`
    try {
      ws.value = new WebSocket(url)
      ws.value.onopen = () => {
        connected.value = true
      }
      ws.value.onclose = () => {
        connected.value = false
        scheduleReconnect()
      }
      ws.value.onerror = () => {
        connected.value = false
      }
      ws.value.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data)
          const set = handlers.get(msg.type)
          if (set) {
            set.forEach(fn => fn(msg.data))
          }
        } catch (err) {
          console.error('WS message parse error:', err)
        }
      }
    } catch (err) {
      console.error('WS connect error:', err)
      scheduleReconnect()
    }
  }

  const scheduleReconnect = () => {
    if (reconnectTimer) clearTimeout(reconnectTimer)
    reconnectTimer = setTimeout(() => connect(), 3000)
  }

  const onMessage = (type: WebSocketMessageType, handler: MessageHandler) => {
    if (!handlers.has(type)) {
      handlers.set(type, new Set())
    }
    handlers.get(type)!.add(handler)
    if (!hasConnected) {
      hasConnected = true
      connect()
    }
    return () => handlers.get(type)?.delete(handler)
  }

  return {
    ws,
    connected,
    onMessage,
    connect,
  }
}

export function useWebSocket() {
  if (!singleton) {
    singleton = createWsManager()
  }
  return singleton
}
