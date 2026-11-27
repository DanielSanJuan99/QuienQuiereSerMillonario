<script setup lang="ts">
import { useTriviaStore } from '../stores/trivia'

const store = useTriviaStore()
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
    <h1 class="text-3xl font-bold mb-6 text-blue-400">Panel de Control en Vivo</h1>

    <div class="mb-6 bg-slate-900 p-4 rounded-xl border border-slate-800">
      <label class="block text-sm font-semibold mb-2">Colección Activa:</label>
      <select
        :value="store.estadoJuego.coleccionIdActiva"
        @change="(e) => store.seleccionarColeccion((e.target as HTMLSelectElement).value)"
        class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white"
      >
        <option v-for="col in store.colecciones" :key="col.id" :value="col.id">
          {{ col.nombre }} ({{ col.preguntas.length }} preguntas)
        </option>
      </select>
    </div>

    <div
      v-if="store.preguntaActual"
      class="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-6"
    >
      <div>
        <span class="text-sm text-slate-400"
          >Pregunta {{ store.estadoJuego.indicePregunta + 1 }} de
          {{ store.coleccionActiva?.preguntas.length }}</span
        >
        <h2 class="text-xl font-bold mt-1">{{ store.preguntaActual.enunciado }}</h2>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div
          v-for="op in ['a', 'b', 'c', 'd'] as const"
          :key="op"
          :class="[
            'p-3 rounded-lg border text-sm',
            store.preguntaActual.correcta.toLowerCase() === op
              ? 'border-emerald-500 bg-emerald-950/40 font-bold'
              : 'border-slate-800 bg-slate-800/50',
          ]"
        >
          <span class="uppercase font-bold text-amber-400">{{ op }}:</span>
          {{ store.preguntaActual[`opcion_${op}`] }}
        </div>
      </div>

      <div class="flex flex-wrap gap-4 pt-4 border-t border-slate-800">
        <button
          @click="store.anteriorPregunta"
          class="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-semibold"
        >
          ◀ Anterior
        </button>
        <button
          @click="store.toggleRevelar"
          :class="[
            'px-4 py-2 rounded-lg font-semibold',
            store.estadoJuego.revelarRespuesta
              ? 'bg-amber-600'
              : 'bg-emerald-600 hover:bg-emerald-500',
          ]"
        >
          {{ store.estadoJuego.revelarRespuesta ? 'Ocultar Respuesta' : 'Revelar Respuesta' }}
        </button>
        <button
          @click="store.siguientePregunta"
          class="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold"
        >
          Siguiente ▶
        </button>
      </div>
    </div>
  </div>
</template>
