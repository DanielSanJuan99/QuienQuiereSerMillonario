<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useTriviaStore, type OpcionLetra } from '../stores/trivia'
import { Users, Phone, HelpCircle } from 'lucide-vue-next'

const store = useTriviaStore()

const letras: OpcionLetra[] = ['A', 'B', 'C', 'D']

const eliminadas5050 = computed<OpcionLetra[]>(() => {
  if (!store.estadoJuego.comodines.cincuenta) {
    return []
  }

  if (Array.isArray(store.opcionesEliminadas5050) && store.opcionesEliminadas5050.length > 0) {
    return store.opcionesEliminadas5050
  }

  const correcta = store.preguntaActual?.correcta
  if (!correcta) return []

  const incorrectas = letras.filter((op) => op !== correcta)
  const semillaBase = `${store.preguntaActual?.id ?? ''}-${store.preguntaActual?.enunciado ?? ''}`
  let hash = 0
  for (let i = 0; i < semillaBase.length; i++) {
    hash = (hash * 31 + semillaBase.charCodeAt(i)) >>> 0
  }

  const copia = [...incorrectas]
  if (copia.length > 1) {
    const idx = hash % copia.length
    const eliminadoExtra = copia.splice(idx, 1)[0]
    return copia.slice(0, 1).concat(eliminadoExtra ? [eliminadoExtra] : [])
  }

  return copia.slice(0, 2)
})

const estaEliminada5050 = (opcion: OpcionLetra) => eliminadas5050.value.includes(opcion)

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

const getClaseOpcion = (opcion: OpcionLetra) => {
  const preseleccionada = store.estadoJuego.opcionPreseleccionada === opcion
  const esCorrecta = store.preguntaActual?.correcta === opcion
  const revelada = store.estadoJuego.revelarRespuesta

  if (revelada) {
    if (esCorrecta) {
      return 'bg-gradient-to-r from-emerald-600 to-teal-600 border-emerald-400 text-white font-bold shadow-[0_0_30px_rgba(16,185,129,0.5)] scale-[1.02]'
    }
    if (preseleccionada && !esCorrecta) {
      return 'bg-gradient-to-r from-rose-600 to-red-600 border-rose-400 text-white font-bold shadow-[0_0_30px_rgba(225,29,72,0.5)]'
    }
  } else if (preseleccionada) {
    return 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold shadow-[0_0_25px_rgba(245,158,11,0.3)] scale-[1.01]'
  }

  return 'bg-slate-900/90 border-slate-700/80 text-slate-200'
}

onMounted(() => {
  if (typeof window === 'undefined') return

  try {
    const estadoGuardado = localStorage.getItem('trivia_estado_juego')
    if (estadoGuardado) {
      const parsed = JSON.parse(estadoGuardado) as Partial<typeof store.estadoJuego>
      Object.assign(store.estadoJuego, parsed, {
        comodines: {
          cincuenta: Boolean(parsed.comodines?.cincuenta ?? store.estadoJuego.comodines.cincuenta),
          publico: Boolean(parsed.comodines?.publico ?? store.estadoJuego.comodines.publico),
          llamar: Boolean(parsed.comodines?.llamar ?? store.estadoJuego.comodines.llamar),
        },
      })
    }

    const eliminadasGuardadas = localStorage.getItem('trivia_5050_eliminadas')
    if (eliminadasGuardadas) {
      const parsed5050 = JSON.parse(eliminadasGuardadas) as unknown
      if (Array.isArray(parsed5050)) {
        store.opcionesEliminadas5050 = parsed5050.filter(
          (op): op is OpcionLetra => op === 'A' || op === 'B' || op === 'C' || op === 'D',
        )
      }
    }
  } catch {
    // Ignorar JSON corrupto en localStorage
  }
})
</script>

<template>
  <main
    class="w-screen h-screen bg-transparent flex flex-col justify-end items-center pb-12 font-sans select-none overflow-hidden"
  >
    <div v-if="store.preguntaActual" class="w-11/12 max-w-5xl space-y-4">
      <!-- Comodines -->
      <div class="flex justify-end gap-3 px-2">
        <div
          :class="[
            'flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-xs tracking-wider transition-all duration-300',
            store.estadoJuego.comodines.cincuenta
              ? 'bg-slate-900/40 border-slate-800 text-slate-600 line-through opacity-50'
              : 'bg-slate-900/90 border-amber-500/40 text-amber-400 shadow-lg shadow-amber-500/10',
          ]"
        >
          <HelpCircle class="w-4 h-4" />
          <span>50 : 50</span>
        </div>

        <div
          :class="[
            'flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-xs tracking-wider transition-all duration-300',
            store.estadoJuego.comodines.publico
              ? 'bg-slate-900/40 border-slate-800 text-slate-600 line-through opacity-50'
              : 'bg-slate-900/90 border-amber-500/40 text-amber-400 shadow-lg shadow-amber-500/10',
          ]"
        >
          <Users class="w-4 h-4" />
          <span>PÚBLICO</span>
        </div>

        <div
          :class="[
            'flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-xs tracking-wider transition-all duration-300',
            store.estadoJuego.comodines.llamar
              ? 'bg-slate-900/40 border-slate-800 text-slate-600 line-through opacity-50'
              : 'bg-slate-900/90 border-amber-500/40 text-amber-400 shadow-lg shadow-amber-500/10',
          ]"
        >
          <Phone class="w-4 h-4" />
          <span>LLAMADA</span>
        </div>
      </div>

      <!-- Tarjeta -->
      <div
        class="bg-slate-950/95 border-2 border-amber-500/60 rounded-3xl p-8 text-white shadow-[0_0_50px_rgba(245,158,11,0.2)] backdrop-blur-xl"
      >
        <div class="text-center mb-8">
          <span
            class="inline-block px-4 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold text-xs tracking-widest uppercase mb-3"
          >
            Pregunta {{ store.estadoJuego.indicePregunta + 1 }}
          </span>
          <h1 class="text-3xl font-extrabold leading-snug tracking-wide text-slate-100">
            {{ store.preguntaActual.enunciado }}
          </h1>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div
            v-for="opcion in letras"
            :key="opcion"
            :class="[
              'relative overflow-hidden p-4 rounded-2xl border-2 flex items-center gap-4 transition-all duration-300',
              estaEliminada5050(opcion) ? 'opacity-0 pointer-events-none' : '',
              getClaseOpcion(opcion),
            ]"
          >
            <span
              class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 font-black flex items-center justify-center shrink-0"
            >
              {{ opcion }}
            </span>
            <span class="text-lg font-medium">
              {{ obtenerTextoOpcion(opcion) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>