import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/capture',
  },
  {
    path: '/capture',
    name: 'capture',
    component: () => import('@/pages/CapturePage.vue'),
    meta: { showTabBar: false },
  },
  {
    path: '/timeline',
    name: 'timeline',
    component: () => import('@/pages/TimelinePage.vue'),
    meta: { showTabBar: true },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/pages/SettingsPage.vue'),
    meta: { showTabBar: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
