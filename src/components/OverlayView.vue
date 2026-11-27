<script setup lang="ts">
import { useTriviaStore } from '../stores/trivia'

const store = useTriviaStore()
</script>

<template>
  <main
    class="w-screen h-screen bg-transparent flex flex-col justify-end items-center pb-12 font-sans select-none"
  >
    <div
      v-if="store.preguntaActual"
      class="w-11/12 max-w-4xl bg-slate-900/95 border-2 border-blue-500 rounded-2xl p-6 text-white shadow-2xl backdrop-blur-md"
    >
      <div class="text-center mb-6">
        <span class="text-xs text-blue-400 font-bold uppercase tracking-wider">
          Pregunta {{ store.estadoJuego.indicePregunta + 1 }}
        </span>
        <h1 class="text-2xl font-bold mt-1 leading-snug">{{ store.preguntaActual.enunciado }}</h1>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div
          v-for="opcion in ['A', 'B', 'C', 'D'] as const"
          :key="opcion"
          :class="[
            'p-3 rounded-xl border flex items-center gap-3 transition-colors duration-300',
            store.estadoJuego.revelarRespuesta && store.preguntaActual.correcta === opcion
              ? 'bg-emerald-600 border-emerald-400 text-white font-bold'
              : 'bg-slate-800/90 border-slate-700 text-slate-200',
          ]"
        >
          <span class="text-amber-400 font-bold text-lg">{{ opcion }}:</span>
          <span>{{
            store.preguntaActual[
              `opcion_${opcion.toLowerCase()}` as keyof typeof store.preguntaActual
            ]
          }}</span>
        </div>
      </div>
    </div>
  </main>
</template>
