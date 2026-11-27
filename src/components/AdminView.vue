<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTriviaStore, type OpcionLetra } from '../stores/trivia'
import {
  FolderPlus,
  Save,
  Trash2,
  Edit3,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-vue-next'
import type { Pregunta } from '../types/trivia'

const store = useTriviaStore()

const nombreNuevaColeccion = ref('')
const coleccionSeleccionadaId = ref(store.estadoJuego.coleccionIdActiva || '')

// Formulario de Pregunta
const preguntaIdEditando = ref<string | null>(null)
const enunciado = ref('')
const opcionA = ref('')
const opcionB = ref('')
const opcionC = ref('')
const opcionD = ref('')
const correcta = ref<OpcionLetra>('A')

const mensajeEstado = ref<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

const formularioValido = computed(() => {
  return Boolean(
    coleccionSeleccionadaId.value &&
      enunciado.value.trim() &&
      opcionA.value.trim() &&
      opcionB.value.trim() &&
      opcionC.value.trim() &&
      opcionD.value.trim(),
  )
})

// Colección activa en pantalla de administración
const coleccionActual = computed(() =>
  store.colecciones.find((c) => c.id === coleccionSeleccionadaId.value),
)

const handleCrearColeccion = () => {
  const nombreLimpio = nombreNuevaColeccion.value.trim()
  if (!nombreLimpio) return

  store.crearColeccion(nombreLimpio)
  const creada = store.colecciones.at(-1)
  if (creada) {
    coleccionSeleccionadaId.value = creada.id
  }

  nombreNuevaColeccion.value = ''
  mensajeEstado.value = {
    tipo: 'ok',
    texto: `Colección "${nombreLimpio}" creada y seleccionada.`,
  }
}

const limpiarFormulario = () => {
  preguntaIdEditando.value = null
  enunciado.value = ''
  opcionA.value = ''
  opcionB.value = ''
  opcionC.value = ''
  opcionD.value = ''
  correcta.value = 'A'
}

const handleGuardarPregunta = () => {
  if (!formularioValido.value) {
    mensajeEstado.value = {
      tipo: 'error',
      texto: 'Completa la colección, el enunciado y las cuatro opciones.',
    }
    return
  }

  const payload = {
    enunciado: enunciado.value.trim(),
    opcion_a: opcionA.value.trim(),
    opcion_b: opcionB.value.trim(),
    opcion_c: opcionC.value.trim(),
    opcion_d: opcionD.value.trim(),
    correcta: correcta.value,
  }

  if (preguntaIdEditando.value) {
    store.editarPregunta(coleccionSeleccionadaId.value, {
      id: preguntaIdEditando.value,
      ...payload,
    })
    mensajeEstado.value = {
      tipo: 'ok',
      texto: 'Pregunta actualizada correctamente.',
    }
  } else {
    store.agregarPregunta(coleccionSeleccionadaId.value, payload)
    mensajeEstado.value = {
      tipo: 'ok',
      texto: 'Pregunta guardada correctamente.',
    }
  }

  limpiarFormulario()
}

const cargarPreguntaParaEditar = (pregunta: Pregunta) => {
  preguntaIdEditando.value = pregunta.id
  enunciado.value = pregunta.enunciado
  opcionA.value = pregunta.opcion_a
  opcionB.value = pregunta.opcion_b
  opcionC.value = pregunta.opcion_c
  opcionD.value = pregunta.opcion_d
  correcta.value = pregunta.correcta
  mensajeEstado.value = null
}

const handleEliminarPregunta = (preguntaId: string) => {
  if (!coleccionSeleccionadaId.value) return
  store.eliminarPregunta(coleccionSeleccionadaId.value, preguntaId)
  if (preguntaIdEditando.value === preguntaId) {
    limpiarFormulario()
  }
  mensajeEstado.value = {
    tipo: 'ok',
    texto: 'Pregunta eliminada.',
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto p-8 space-y-8">
    <!-- Mensaje de estado -->
    <div
      v-if="mensajeEstado"
      :class="[
        'flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium',
        mensajeEstado.tipo === 'ok'
          ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
          : 'bg-rose-950/60 border-rose-700 text-rose-300',
      ]"
    >
      <CheckCircle2 v-if="mensajeEstado.tipo === 'ok'" class="w-4 h-4 shrink-0" />
      <AlertCircle v-else class="w-4 h-4 shrink-0" />
      <span>{{ mensajeEstado.texto }}</span>
    </div>

    <!-- Crear Colección -->
    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <h2 class="text-lg font-bold text-white flex items-center gap-2">
        <FolderPlus class="w-5 h-5 text-blue-400" />
        <span>Crear Nueva Colección</span>
      </h2>
      <div class="flex gap-3">
        <input
          v-model="nombreNuevaColeccion"
          @keydown.enter="handleCrearColeccion"
          placeholder="Nombre de la colección (ej. Pokémon TCG, Cine)"
          class="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
        />
        <button
          type="button"
          @click="handleCrearColeccion"
          :disabled="!nombreNuevaColeccion.trim()"
          class="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:opacity-40 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Crear</span>
        </button>
      </div>
    </div>

    <!-- Formulario de Creación / Edición -->
    <form
      @submit.prevent="handleGuardarPregunta"
      class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6"
    >
      <div class="flex justify-between items-center">
        <h2 class="text-lg font-bold text-white">
          {{ preguntaIdEditando ? 'Editar Pregunta' : 'Agregar Nueva Pregunta' }}
        </h2>
        <button
          v-if="preguntaIdEditando"
          type="button"
          @click="limpiarFormulario"
          class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
        >
          <X class="w-3.5 h-3.5" />
          <span>Cancelar Edición</span>
        </button>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Colección Destino
          </label>
          <select
            v-model="coleccionSeleccionadaId"
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="" disabled>Seleccione una colección...</option>
            <option v-for="col in store.colecciones" :key="col.id" :value="col.id">
              {{ col.nombre }} ({{ col.preguntas.length }})
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Pregunta / Enunciado
          </label>
          <input
            v-model="enunciado"
            placeholder="Escribe la pregunta..."
            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              Opción A
            </label>
            <input
              v-model="opcionA"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              Opción B
            </label>
            <input
              v-model="opcionB"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              Opción C
            </label>
            <input
              v-model="opcionC"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              Opción D
            </label>
            <input
              v-model="opcionD"
              class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Respuesta Correcta
          </label>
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
          type="submit"
          :disabled="!formularioValido"
          class="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:opacity-40 text-white font-extrabold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
        >
          <Save class="w-5 h-5" />
          <span>{{ preguntaIdEditando ? 'Actualizar Pregunta' : 'Guardar Pregunta' }}</span>
        </button>
      </div>
    </form>

    <!-- Lista de Preguntas de la Colección Seleccionada -->
    <div
      v-if="coleccionActual"
      class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
    >
      <div class="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 class="text-md font-bold text-white">
          Preguntas en "{{ coleccionActual.nombre }}" ({{ coleccionActual.preguntas.length }})
        </h3>
      </div>

      <div
        v-if="coleccionActual.preguntas.length === 0"
        class="text-sm text-slate-500 py-4 text-center"
      >
        No hay preguntas registradas en esta colección.
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="(p, index) in coleccionActual.preguntas"
          :key="p.id"
          class="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex items-center justify-between gap-4 transition-all hover:border-slate-700"
        >
          <div class="space-y-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold text-amber-400">#{{ index + 1 }}</span>
              <p class="text-sm font-semibold text-white truncate">{{ p.enunciado }}</p>
            </div>
            <p class="text-xs text-slate-400">
              Respuesta correcta: <strong class="text-emerald-400">{{ p.correcta }}</strong>
            </p>
          </div>

          <!-- Botones de Acción -->
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              @click="cargarPreguntaParaEditar(p)"
              class="p-2 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg transition-colors cursor-pointer"
              title="Editar"
            >
              <Edit3 class="w-4 h-4" />
            </button>
            <button
              type="button"
              @click="handleEliminarPregunta(p.id)"
              class="p-2 bg-slate-800 hover:bg-rose-950/80 text-rose-400 rounded-lg transition-colors cursor-pointer"
              title="Eliminar"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>