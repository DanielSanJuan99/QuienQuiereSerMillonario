import { createRouter, createWebHistory } from 'vue-router'
import OverlayView from '../components/OverlayView.vue'
import ControlView from '../components/ControlView.vue'
import AdminView from '../components/AdminView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/overlay', name: 'overlay', component: OverlayView },
    { path: '/panel', name: 'panel', component: ControlView },
    { path: '/admin', name: 'admin', component: AdminView },
    { path: '/', redirect: '/panel' },
  ],
})

export default router
