<script setup lang="ts">
import { ref } from 'vue'
import { useTriviaStore } from '../stores/trivia'
import { FolderPlus, Save } from 'lucide-vue-next'

const store = useTriviaStore()

const nombreNuevaColeccion = ref('')
const coleccionSeleccionadaId = ref('')

const enunciado = ref('')
const opcionA = ref('')
const opcionB = ref('')
const opcionC = ref('')
const opcionD = ref('')
const correcta = ref<'A' | 'B' | 'C' | 'D'>('A')

const handleCrearColeccion = () => {
  if (!nombreNuevaColeccion.value.trim()) return
  store.crearColeccion(nombreNuevaColeccion.value)
  nombreNuevaColeccion.value = ''
}

const handleGuardarPregunta = () => {
  if (
    !coleccionSeleccionadaId.value ||
    !enunciado.value ||
    !opcionA.value ||
    !opcionB.value ||
    !opcionC.value ||
    !opcionD.value
  )
    return

  store.agregarPregunta(coleccionSeleccionadaId.value, {
    enunciado: enunciado.value,
    opcion_a: opcionA.value,
    opcion_b: opcionB.value,
    opcion_c: opcionC.value,
    opcion_d: opcionD.value,
    correcta: correcta.value,
  })

  enunciado.value = ''
  opcionA.value = ''
  opcionB.value = ''
  opcionC.value = ''
  opcionD.value = ''
  correcta.value = 'A'
}
</script>

<template>
  <div class="max-w-4xl mx-auto p-8 space-y-8">
    <!-- Crear Colección -->
    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <h2 class="text-lg font-bold text-white flex items-center gap-2">
        <FolderPlus class="w-5 h-5 text-blue-400" />
        <span>Crear Nueva Colección</span>
      </h2>
      <div class="flex gap-3">
        <input
          v-model="nombreNuevaColeccion"
          placeholder="Nombre de la colección (ej. Pokémon TCG, Cine)"
          class="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
        />
        <button
          @click="handleCrearColeccion"
          class="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2"
        >
          <span>Crear</span>
        </button>
      </div>
    </div>

    <!-- Formulario de Preguntas -->
    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <h2 class="text-lg font-bold text-white">Agregar Pregunta</h2>

      <div class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2"
            >Colección Destino</label
          >
          <select
            v-model="coleccionSeleccionadaId"
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="" disabled>Seleccione una colección...</option>
            <option v-for="col in store.colecciones" :key="col.id" :value="col.id">
              {{ col.nombre }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2"
            >Pregunta / Enunciado</label
          >
          <input
            v-model="enunciado"
            placeholder="Escribe la pregunta..."
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1"
              >Opción A</label
            >
            <input
              v-model="opcionA"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1"
              >Opción B</label
            >
            <input
              v-model="opcionB"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1"
              >Opción C</label
            >
            <input
              v-model="opcionC"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1"
              >Opción D</label
            >
            <input
              v-model="opcionD"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2"
            >Respuesta Correcta</label
          >
          <select
            v-model="correcta"
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-amber-400 font-bold focus:border-blue-500 focus:outline-none"
          >
            <option value="A">Opción A</option>
            <option value="B">Opción B</option>
            <option value="C">Opción C</option>
            <option value="D">Opción D</option>
          </select>
        </div>

        <button
          @click="handleGuardarPregunta"
          :disabled="!coleccionSeleccionadaId || !enunciado"
          class="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:opacity-40 text-white font-extrabold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
        >
          <Save class="w-5 h-5" />
          <span>Guardar Pregunta</span>
        </button>
      </div>
    </div>
  </div>
</template>
