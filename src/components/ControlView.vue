<script setup lang="ts">
import { useTriviaStore } from '../stores/trivia'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  CheckCircle2,
  HelpCircle,
  Users,
  Phone,
} from 'lucide-vue-next'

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
      <!-- Fila Superior: Título + Botones de Comodines -->
      <div class="flex justify-between items-center border-b border-slate-800 pb-4 gap-4">
        <div>
          <span class="text-xs font-bold text-blue-400 tracking-wider uppercase">
            Pregunta {{ store.estadoJuego.indicePregunta + 1 }} de
            {{ store.coleccionActiva?.preguntas.length }}
          </span>
          <h2 class="text-2xl font-bold text-white mt-1">{{ store.preguntaActual.enunciado }}</h2>
        </div>

        <!-- Botones de Comodines -->
        <div class="flex items-center gap-2 shrink-0">
          <button
            @click="store.toggleComodin('cincuenta')"
            :class="[
              'px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all',
              store.estadoJuego.comodines.cincuenta
                ? 'bg-rose-950/60 border-rose-500/50 text-rose-400 line-through'
                : 'bg-slate-800 border-slate-700 text-amber-400 hover:border-amber-400',
            ]"
          >
            <HelpCircle class="w-4 h-4" />
            <span>50:50</span>
          </button>

          <button
            @click="store.toggleComodin('publico')"
            :class="[
              'px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all',
              store.estadoJuego.comodines.publico
                ? 'bg-rose-950/60 border-rose-500/50 text-rose-400 line-through'
                : 'bg-slate-800 border-slate-700 text-amber-400 hover:border-amber-400',
            ]"
          >
            <Users class="w-4 h-4" />
            <span>Público</span>
          </button>

          <button
            @click="store.toggleComodin('llamar')"
            :class="[
              'px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all',
              store.estadoJuego.comodines.llamar
                ? 'bg-rose-950/60 border-rose-500/50 text-rose-400 line-through'
                : 'bg-slate-800 border-slate-700 text-amber-400 hover:border-amber-400',
            ]"
          >
            <Phone class="w-4 h-4" />
            <span>Llamada</span>
          </button>
        </div>
      </div>

      <!-- Opciones Interactivas para Preseleccionar -->
      <div class="grid grid-cols-2 gap-4">
        <button
          v-for="op in ['A', 'B', 'C', 'D'] as const"
          :key="op"
          @click="store.preseleccionarOpcion(op)"
          :class="[
            'p-4 rounded-xl border flex items-center justify-between text-sm transition-all text-left cursor-pointer',
            store.estadoJuego.opcionPreseleccionada === op
              ? 'border-amber-400 bg-amber-500/10 text-amber-300 font-bold ring-2 ring-amber-400/30'
              : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700',
          ]"
        >
          <span class="flex items-center gap-2">
            <strong class="uppercase text-amber-400">{{ op }}:</strong>
            <span>{{
              store.preguntaActual[
                `opcion_${op.toLowerCase()}` as keyof typeof store.preguntaActual
              ]
            }}</span>
          </span>

          <span
            v-if="store.preguntaActual.correcta === op"
            class="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1 shrink-0"
          >
            <CheckCircle2 class="w-3.5 h-3.5" />
            <span>Correcta</span>
          </span>
        </button>
      </div>

      <!-- Botones de Acción -->
      <div class="flex items-center justify-between pt-6 border-t border-slate-800">
        <button
          @click="store.anteriorPregunta"
          class="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all disabled:opacity-40 flex items-center gap-2"
          :disabled="store.estadoJuego.indicePregunta === 0"
        >
          <ChevronLeft class="w-5 h-5" />
          <span>Anterior</span>
        </button>

        <button
          @click="store.toggleRevelar"
          :class="[
            'px-6 py-3 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all shadow-lg flex items-center gap-2.5',
            store.estadoJuego.revelarRespuesta
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30',
          ]"
        >
          <EyeOff v-if="store.estadoJuego.revelarRespuesta" class="w-5 h-5" />
          <Eye v-else class="w-5 h-5" />
          <span>{{
            store.estadoJuego.revelarRespuesta ? 'Ocultar Respuesta' : 'Revelar Respuesta'
          }}</span>
        </button>

        <button
          @click="store.siguientePregunta"
          class="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2"
        >
          <span>Siguiente</span>
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>
    </div>
  </div>
</template>
