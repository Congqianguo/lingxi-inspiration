import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
  },
  {
    path: '/',
    redirect: '/workspace/default',
  },
  {
    path: '/workspace/:id',
    name: 'workspace',
    component: () => import('@/layouts/WorkspaceLayout.vue'),
    children: [
      {
        path: '',
        name: 'workspace-ideas',
        component: () => import('@/pages/WorkspacePage.vue'),
      },
    ],
  },
  {
    path: '/graph',
    name: 'graph',
    component: () => import('@/pages/GraphPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router