<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTriviaStore } from '../stores/trivia'
import { FolderPlus, Save, Trash2, Edit3, X } from 'lucide-vue-next'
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
const correcta = ref<'A' | 'B' | 'C' | 'D'>('A')

// Colección activa en pantalla de administración
const coleccionActual = computed(() =>
  store.colecciones.find((c) => c.id === coleccionSeleccionadaId.value),
)

const handleCrearColeccion = () => {
  if (!nombreNuevaColeccion.value.trim()) return
  store.crearColeccion(nombreNuevaColeccion.value)
  nombreNuevaColeccion.value = ''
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
  if (
    !coleccionSeleccionadaId.value ||
    !enunciado.value ||
    !opcionA.value ||
    !opcionB.value ||
    !opcionC.value ||
    !opcionD.value
  )
    return

  if (preguntaIdEditando.value) {
    // Editar existente
    store.editarPregunta(coleccionSeleccionadaId.value, {
      id: preguntaIdEditando.value,
      enunciado: enunciado.value,
      opcion_a: opcionA.value,
      opcion_b: opcionB.value,
      opcion_c: opcionC.value,
      opcion_d: opcionD.value,
      correcta: correcta.value,
    })
  } else {
    // Crear nueva
    store.agregarPregunta(coleccionSeleccionadaId.value, {
      enunciado: enunciado.value,
      opcion_a: opcionA.value,
      opcion_b: opcionB.value,
      opcion_c: opcionC.value,
      opcion_d: opcionD.value,
      correcta: correcta.value,
    })
  }

  limpiarFormulario()
}

const CargarPreguntaParaEditar = (pregunta: Pregunta) => {
  preguntaIdEditando.value = pregunta.id
  enunciado.value = pregunta.enunciado
  opcionA.value = pregunta.opcion_a
  opcionB.value = pregunta.opcion_b
  opcionC.value = pregunta.opcion_c
  opcionD.value = pregunta.opcion_d
  correcta.value = pregunta.correcta
}

const handleEliminarPregunta = (preguntaId: string) => {
  if (!coleccionSeleccionadaId.value) return
  store.eliminarPregunta(coleccionSeleccionadaId.value, preguntaId)
  if (preguntaIdEditando.value === preguntaId) {
    limpiarFormulario()
  }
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

    <!-- Formulario de Creación / Edición -->
    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div class="flex justify-between items-center">
        <h2 class="text-lg font-bold text-white">
          {{ preguntaIdEditando ? 'Editar Pregunta' : 'Agregar Nueva Pregunta' }}
        </h2>
        <button
          v-if="preguntaIdEditando"
          @click="limpiarFormulario"
          class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg flex items-center gap-1"
        >
          <X class="w-3.5 h-3.5" />
          <span>Cancelar Edición</span>
        </button>
      </div>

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
          class="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:opacity-40 text-white font-extrabold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save class="w-5 h-5" />
          <span>{{ preguntaIdEditando ? 'Actualizar Pregunta' : 'Guardar Pregunta' }}</span>
        </button>
      </div>
    </div>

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
              @click="CargarPreguntaParaEditar(p)"
              class="p-2 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg transition-colors cursor-pointer"
              title="Editar"
            >
              <Edit3 class="w-4 h-4" />
            </button>
            <button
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
