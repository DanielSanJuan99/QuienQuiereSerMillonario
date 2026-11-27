import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Coleccion, EstadoJuego, Pregunta } from '../types/trivia'

export const useTriviaStore = defineStore('trivia', () => {
  const coleccionesGuardadas = localStorage.getItem('trivia_colecciones')
  const estadoGuardado = localStorage.getItem('trivia_estado_juego')

  const colecciones = ref<Coleccion[]>(
    coleccionesGuardadas
      ? JSON.parse(coleccionesGuardadas)
      : [
          {
            id: 'default-1',
            nombre: 'Cultura General',
            preguntas: [
              {
                id: 'p1',
                enunciado: '¿Cuál es el planeta más cercano al Sol?',
                opcion_a: 'Venus',
                opcion_b: 'Mercurio',
                opcion_c: 'Marte',
                opcion_d: 'Júpiter',
                correcta: 'B',
              },
            ],
          },
        ],
  )

  // FIX 1: Se agrega opcionPreseleccionada explícitamente en el estado inicial
  const estadoJuego = ref<EstadoJuego>(
    estadoGuardado
      ? JSON.parse(estadoGuardado)
      : {
          coleccionIdActiva: 'default-1',
          indicePregunta: 0,
          opcionPreseleccionada: null,
          revelarRespuesta: false,
          comodines: { cincuenta: false, publico: false, llamar: false },
        },
  )

  // Persistencia automática
  watch(
    colecciones,
    (nuevas) => localStorage.setItem('trivia_colecciones', JSON.stringify(nuevas)),
    { deep: true },
  )

  watch(
    estadoJuego,
    (nuevo) => localStorage.setItem('trivia_estado_juego', JSON.stringify(nuevo)),
    { deep: true },
  )

  // Sincronización instantánea en OBS / Pestañas cruzadas
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === 'trivia_estado_juego' && e.newValue) {
        estadoJuego.value = JSON.parse(e.newValue)
      }
      if (e.key === 'trivia_colecciones' && e.newValue) {
        colecciones.value = JSON.parse(e.newValue)
      }
    })
  }

  // Getters
  const coleccionActiva = computed(() =>
    colecciones.value.find((c) => c.id === estadoJuego.value.coleccionIdActiva),
  )

  const preguntaActual = computed(() => {
    if (!coleccionActiva.value) return null
    return coleccionActiva.value.preguntas[estadoJuego.value.indicePregunta] || null
  })

  // Acciones
  function crearColeccion(nombre: string) {
    const nueva: Coleccion = {
      id: Date.now().toString(),
      nombre,
      preguntas: [],
    }
    colecciones.value.push(nueva)
    if (!estadoJuego.value.coleccionIdActiva) {
      estadoJuego.value.coleccionIdActiva = nueva.id
    }
  }

  function agregarPregunta(coleccionId: string, pregunta: Omit<Pregunta, 'id'>) {
    const target = colecciones.value.find((c) => c.id === coleccionId)
    if (target) {
      target.preguntas.push({
        ...pregunta,
        id: Date.now().toString(),
      })
    }
  }

  function seleccionarColeccion(id: string) {
    estadoJuego.value.coleccionIdActiva = id
    estadoJuego.value.indicePregunta = 0
    estadoJuego.value.opcionPreseleccionada = null
    estadoJuego.value.revelarRespuesta = false
  }

  function preseleccionarOpcion(opcion: 'A' | 'B' | 'C' | 'D') {
    if (estadoJuego.value.opcionPreseleccionada === opcion) {
      estadoJuego.value.opcionPreseleccionada = null
    } else {
      estadoJuego.value.opcionPreseleccionada = opcion
    }
  }

  function siguientePregunta() {
    if (
      coleccionActiva.value &&
      estadoJuego.value.indicePregunta < coleccionActiva.value.preguntas.length - 1
    ) {
      estadoJuego.value.indicePregunta++
      estadoJuego.value.opcionPreseleccionada = null
      estadoJuego.value.revelarRespuesta = false
    }
  }

  function anteriorPregunta() {
    if (estadoJuego.value.indicePregunta > 0) {
      estadoJuego.value.indicePregunta--
      estadoJuego.value.opcionPreseleccionada = null
      estadoJuego.value.revelarRespuesta = false
    }
  }

  function toggleRevelar() {
    estadoJuego.value.revelarRespuesta = !estadoJuego.value.revelarRespuesta
  }

  function toggleComodin(tipo: 'cincuenta' | 'publico' | 'llamar') {
    estadoJuego.value.comodines[tipo] = !estadoJuego.value.comodines[tipo]
  }

  return {
    colecciones,
    estadoJuego,
    coleccionActiva,
    preguntaActual,
    crearColeccion,
    agregarPregunta,
    seleccionarColeccion,
    preseleccionarOpcion,
    siguientePregunta,
    anteriorPregunta,
    toggleRevelar,
    toggleComodin,
  }
})
