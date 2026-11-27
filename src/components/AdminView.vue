<script setup lang="ts">
import { ref } from 'vue'
import { useTriviaStore } from '../stores/trivia'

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
  if (!coleccionSeleccionadaId.value) return
  if (!enunciado.value || !opcionA.value || !opcionB.value || !opcionC.value || !opcionD.value)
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
  <div class="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans max-w-4xl mx-auto space-y-8">
    <h1 class="text-3xl font-bold text-blue-400">Administrador de Preguntas</h1>

    <!-- 1. Crear Colección -->
    <div class="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-4">
      <h2 class="text-xl font-bold text-slate-200">Nueva Colección</h2>
      <div class="flex gap-4">
        <input
          v-model="nombreNuevaColeccion"
          placeholder="Nombre de la colección (ej. Anime, Historia)"
          class="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
        />
        <button
          @click="handleCrearColeccion"
          class="bg-blue-600 hover:bg-blue-500 font-bold px-6 py-2.5 rounded-lg"
        >
          Crear
        </button>
      </div>
    </div>

    <!-- 2. Formulario de Creación de Pregunta -->
    <div class="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-4">
      <h2 class="text-xl font-bold text-slate-200">Agregar Pregunta a Colección</h2>

      <div>
        <label class="block text-sm font-semibold mb-1">Seleccionar Colección:</label>
        <select
          v-model="coleccionSeleccionadaId"
          class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
        >
          <option value="" disabled>Seleccione una colección...</option>
          <option v-for="col in store.colecciones" :key="col.id" :value="col.id">
            {{ col.nombre }}
          </option>
        </select>
      </div>

      <!-- Input Pregunta -->
      <div>
        <label class="block text-sm font-semibold mb-1">Enunciado de la Pregunta:</label>
        <input
          v-model="enunciado"
          placeholder="¿En qué año ocurrió...?"
          class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
        />
      </div>

      <!-- 4 Inputs Respuestas -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-semibold mb-1 text-amber-400">Respuesta A:</label>
          <input
            v-model="opcionA"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
          />
        </div>
        <div>
          <label class="block text-sm font-semibold mb-1 text-amber-400">Respuesta B:</label>
          <input
            v-model="opcionB"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
          />
        </div>
        <div>
          <label class="block text-sm font-semibold mb-1 text-amber-400">Respuesta C:</label>
          <input
            v-model="opcionC"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
          />
        </div>
        <div>
          <label class="block text-sm font-semibold mb-1 text-amber-400">Respuesta D:</label>
          <input
            v-model="opcionD"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white"
          />
        </div>
      </div>

      <!-- Selector Respuesta Correcta -->
      <div>
        <label class="block text-sm font-semibold mb-1">Respuesta Correcta:</label>
        <select
          v-model="correcta"
          class="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-bold text-amber-400"
        >
          <option value="A">Opción A</option>
          <option value="B">Opción B</option>
          <option value="C">Opción C</option>
          <option value="D">Opción D</option>
        </select>
      </div>

      <!-- Botón Guardar -->
      <button
        @click="handleGuardarPregunta"
        :disabled="!coleccionSeleccionadaId || !enunciado"
        class="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:opacity-50 font-bold py-3 rounded-lg transition-colors"
      >
        Guardar Pregunta
      </button>
    </div>
  </div>
</template>
