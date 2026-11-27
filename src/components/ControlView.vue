<script setup lang="ts">
import { useTriviaStore } from '../stores/trivia'

const store = useTriviaStore()
</script>

<template>
  <div class="max-w-5xl mx-auto p-8 space-y-6">
    <!-- Selector de Colección Activa -->
    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
      <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2"
        >Colección Activa en Stream</label
      >
      <select
        :value="store.estadoJuego.coleccionIdActiva"
        @change="(e) => store.seleccionarColeccion((e.target as HTMLSelectElement).value)"
        class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white font-medium focus:border-blue-500 focus:outline-none"
      >
        <option v-for="col in store.colecciones" :key="col.id" :value="col.id">
          {{ col.nombre }} ({{ col.preguntas.length }} preguntas)
        </option>
      </select>
    </div>

    <!-- Monitor y Controles en Vivo -->
    <div
      v-if="store.preguntaActual"
      class="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-xl"
    >
      <div class="flex justify-between items-start border-b border-slate-800 pb-4">
        <div>
          <span class="text-xs font-bold text-blue-400 tracking-wider uppercase">
            Pregunta {{ store.estadoJuego.indicePregunta + 1 }} de
            {{ store.coleccionActiva?.preguntas.length }}
          </span>
          <h2 class="text-2xl font-bold text-white mt-1">{{ store.preguntaActual.enunciado }}</h2>
        </div>
      </div>

      <!-- Opciones con indicador de respuesta correcta -->
      <div class="grid grid-cols-2 gap-4">
        <div
          v-for="op in ['a', 'b', 'c', 'd'] as const"
          :key="op"
          :class="[
            'p-4 rounded-xl border flex items-center justify-between text-sm',
            store.preguntaActual.correcta.toLowerCase() === op
              ? 'border-emerald-500/80 bg-emerald-950/30 text-emerald-300 font-bold'
              : 'border-slate-800 bg-slate-950/50 text-slate-400',
          ]"
        >
          <span
            ><strong class="uppercase text-amber-400 mr-2">{{ op }}:</strong>
            {{ store.preguntaActual[`opcion_${op}`] }}</span
          >
          <span
            v-if="store.preguntaActual.correcta.toLowerCase() === op"
            class="text-xs bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-md border border-emerald-500/30"
          >
            Correcta
          </span>
        </div>
      </div>

      <!-- Botones de Acción -->
      <div class="flex items-center justify-between pt-6 border-t border-slate-800">
        <button
          @click="store.anteriorPregunta"
          class="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all disabled:opacity-40"
          :disabled="store.estadoJuego.indicePregunta === 0"
        >
          ◀ Anterior
        </button>

        <button
          @click="store.toggleRevelar"
          :class="[
            'px-6 py-3 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all shadow-lg',
            store.estadoJuego.revelarRespuesta
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30',
          ]"
        >
          {{ store.estadoJuego.revelarRespuesta ? '🙈 Ocultar Respuesta' : '👁️ Revelar Respuesta' }}
        </button>

        <button
          @click="store.siguientePregunta"
          class="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-600/30"
        >
          Siguiente ▶
        </button>
      </div>
    </div>
  </div>
</template>
