<script setup lang="ts">
import { computed } from 'vue'
import { useTriviaStore, type OpcionLetra } from '../stores/trivia'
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

const letras: OpcionLetra[] = ['A', 'B', 'C', 'D']

const eliminadas = computed<OpcionLetra[]>(() =>
  Array.isArray(store.opcionesEliminadas5050) ? store.opcionesEliminadas5050 : [],
)

const totalPreguntas = computed(() => store.coleccionActiva?.preguntas.length ?? 0)

const esUltimaPregunta = computed(() => {
  if (totalPreguntas.value === 0) return true
  return store.estadoJuego.indicePregunta >= totalPreguntas.value - 1
})

const estaEliminada = (op: OpcionLetra) => eliminadas.value.includes(op)

const obtenerTextoOpcion = (letra: OpcionLetra): string => {
  const p = store.preguntaActual
  if (!p) return ''
  const mapa: Record<OpcionLetra, string> = {
    A: p.opcion_a,
    B: p.opcion_b,
    C: p.opcion_c,
    D: p.opcion_d,
  }
  return mapa[letra] ?? ''
}

const handleToggleRevelar = () => {
  if (!store.preguntaActual) return
  store.toggleRevelar()
}
</script>

<template>
  <div class="max-w-5xl mx-auto p-8 space-y-6">
    <!-- Selector de Colección Activa -->
    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
      <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
        Colección Activa en Stream
      </label>
      <select
        :value="store.estadoJuego.coleccionIdActiva ?? ''"
        @change="(e) => store.seleccionarColeccion((e.target as HTMLSelectElement).value)"
        class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white font-medium focus:border-blue-500 focus:outline-none"
      >
        <option value="" disabled>Seleccione una colección...</option>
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
            Pregunta {{ store.estadoJuego.indicePregunta + 1 }} de {{ totalPreguntas }}
          </span>
          <h2 class="text-2xl font-bold text-white mt-1">{{ store.preguntaActual.enunciado }}</h2>
        </div>

        <!-- Botones de Comodines -->
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            @click="store.toggleComodin('cincuenta')"
            :class="[
              'px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer',
              store.estadoJuego.comodines.cincuenta
                ? 'bg-rose-950/60 border-rose-500/50 text-rose-400 line-through'
                : 'bg-slate-800 border-slate-700 text-amber-400 hover:border-amber-400',
            ]"
          >
            <HelpCircle class="w-4 h-4" />
            <span>50:50</span>
          </button>

          <button
            type="button"
            @click="store.toggleComodin('publico')"
            :class="[
              'px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer',
              store.estadoJuego.comodines.publico
                ? 'bg-rose-950/60 border-rose-500/50 text-rose-400 line-through'
                : 'bg-slate-800 border-slate-700 text-amber-400 hover:border-amber-400',
            ]"
          >
            <Users class="w-4 h-4" />
            <span>Público</span>
          </button>

          <button
            type="button"
            @click="store.toggleComodin('llamar')"
            :class="[
              'px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer',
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
          type="button"
          v-for="op in letras"
          :key="op"
          :disabled="estaEliminada(op)"
          @click="store.preseleccionarOpcion(op)"
          :class="[
            'p-4 rounded-xl border flex items-center justify-between text-sm transition-all text-left',
            estaEliminada(op)
              ? 'opacity-35 line-through cursor-not-allowed border-slate-800 bg-slate-950/30 text-slate-500'
              : store.estadoJuego.opcionPreseleccionada === op
                ? 'border-amber-400 bg-amber-500/10 text-amber-300 font-bold ring-2 ring-amber-400/30 cursor-pointer'
                : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700 cursor-pointer',
          ]"
        >
          <span class="flex items-center gap-2">
            <strong class="uppercase text-amber-400">{{ op }}:</strong>
            <span>{{ obtenerTextoOpcion(op) }}</span>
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
          type="button"
          @click="store.anteriorPregunta"
          class="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all disabled:opacity-40 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          :disabled="store.estadoJuego.indicePregunta === 0"
        >
          <ChevronLeft class="w-5 h-5" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          :disabled="false"
          @click="handleToggleRevelar"
          :class="[
            'px-6 py-3 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all shadow-lg flex items-center gap-2.5 cursor-pointer',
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
          type="button"
          @click="store.siguientePregunta"
          :disabled="esUltimaPregunta"
          class="px-5 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:opacity-40 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Siguiente</span>
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Sin preguntas en la colección -->
    <div
      v-else
      class="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm"
    >
      Selecciona una colección con preguntas para comenzar.
    </div>
  </div>
</template>