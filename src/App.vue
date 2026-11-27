<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Sliders, FileText, Tv } from 'lucide-vue-next'

const route = useRoute()
</script>

<template>
  <div
    class="min-h-screen font-sans selection:bg-blue-500 selection:text-white transition-colors"
    :class="{
      'bg-slate-950 overflow-y-auto': route.path !== '/overlay',
      'bg-transparent overflow-hidden': route.path === '/overlay',
    }"
  >
    <!-- Navbar visible únicamente fuera del Overlay -->
    <header
      v-if="route.path !== '/overlay'"
      class="bg-slate-900/80 border-b border-slate-800 backdrop-blur-md sticky top-0 z-50"
    >
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-3 h-3 rounded-full bg-blue-500 animate-pulse"></div>
          <span
            class="font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 uppercase text-sm"
          >
            Millonario TV
          </span>
        </div>

        <nav class="flex gap-2">
          <RouterLink
            to="/panel"
            class="px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-2"
            :class="
              route.path === '/panel'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            "
          >
            <Sliders class="w-4 h-4" />
            <span>Panel de Control</span>
          </RouterLink>

          <RouterLink
            to="/admin"
            class="px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-2"
            :class="
              route.path === '/admin'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            "
          >
            <FileText class="w-4 h-4" />
            <span>Creador de Preguntas</span>
          </RouterLink>

          <RouterLink
            to="/overlay"
            target="_blank"
            class="px-4 py-2 rounded-lg font-semibold text-sm text-amber-400 hover:bg-amber-400/10 border border-amber-400/30 transition-all duration-200 flex items-center gap-2"
          >
            <Tv class="w-4 h-4" />
            <span>Abrir Overlay (OBS)</span>
          </RouterLink>
        </nav>
      </div>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>
