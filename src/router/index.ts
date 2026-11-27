import { createRouter, createWebHistory } from 'vue-router'
import OverlayView from '../components/OverlayView.vue'
import ControlView from '../components/ControlView.vue'
import AdminView from '../components/AdminView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/overlay', name: 'overlay', component: OverlayView },
    { path: '/panel', name: 'panel', component: ControlView },
    { path: '/admin', name: 'admin', component: AdminView },
    { path: '/', redirect: '/panel' },
    { path: '/:pathMatch(.*)*', redirect: '/panel' },
  ],
})

export default router