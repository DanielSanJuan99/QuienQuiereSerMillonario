<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import OverlayView from './components/OverlayView.vue'
import ControlView from './components/ControlView.vue'
import AdminView from './components/AdminView.vue'

const currentView = ref('control')

onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  const viewParam = params.get('view')
  if (viewParam && ['overlay', 'control', 'admin'].includes(viewParam)) {
    currentView.value = viewParam
  }
})

const activeComponent = computed(() => {
  switch (currentView.value) {
    case 'overlay':
      return OverlayView
    case 'admin':
      return AdminView
    default:
      return ControlView
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-950">
    <!-- Barra de navegación sólo visible cuando no es el overlay de OBS -->
    <nav
      v-if="currentView !== 'overlay'"
      class="bg-slate-900 border-b border-slate-800 p-4 flex gap-4 justify-center"
    >
      <button
        @click="currentView = 'control'"
        :class="[
          'px-4 py-2 rounded-lg font-bold',
          currentView === 'control' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white',
        ]"
      >
        🎛️ Panel de Control
      </button>
      <button
        @click="currentView = 'admin'"
        :class="[
          'px-4 py-2 rounded-lg font-bold',
          currentView === 'admin' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white',
        ]"
      >
        📝 Gestor de Preguntas
      </button>
      <button
        @click="currentView = 'overlay'"
        :class="[
          'px-4 py-2 rounded-lg font-bold',
          currentView === 'overlay' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white',
        ]"
      >
        📺 Vista Overlay (OBS)
      </button>
    </nav>

    <!-- Componente activo -->
    <component :is="activeComponent" />
  </div>
</template>
