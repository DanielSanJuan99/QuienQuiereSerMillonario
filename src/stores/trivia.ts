import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Coleccion, EstadoJuego, Pregunta } from '../types/trivia'

export const useTriviaStore = defineStore('trivia', () => {
  const coleccionesGuardadas = localStorage.getItem('trivia_colecciones')

  const estadoInicial: EstadoJuego = {
    coleccionIdActiva: 'default-1',
    indicePregunta: 0,
    opcionPreseleccionada: null,
    revelarRespuesta: false,
    comodines: { cincuenta: false, publico: false, llamar: false },
  }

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

  const estadoJuego = ref<EstadoJuego>(estadoInicial)

  // Control para evitar rebotes de eventos
  let isReceiving = false

  // Conexión nativa apuntando a la ruta dedicada
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const wsUrl = `${protocol}//${window.location.host}/ws-trivia`
  const ws = new WebSocket(wsUrl)

  ws.onopen = () => {
    console.log('Conectado al WebSocket de Trivia')
  }

  // Escuchar eventos sin disparar el watcher de reemisión
  ws.onmessage = (event) => {
    try {
      const nuevoEstado = JSON.parse(event.data)
      isReceiving = true
      Object.assign(estadoJuego.value, nuevoEstado)
      setTimeout(() => {
        isReceiving = false
      }, 50)
    } catch (e) {
      console.error('Error al procesar estado recibido:', e)
    }
  }

  ws.onerror = (err) => {
    console.warn('Advertencia en WebSocket cliente:', err)
  }

  // Transmitir únicamente si la acción fue generada por el usuario
  watch(
    estadoJuego,
    (nuevo) => {
      if (isReceiving) return

      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(nuevo))
      }
    },
    { deep: true },
  )

  watch(
    colecciones,
    (nuevas) => {
      localStorage.setItem('trivia_colecciones', JSON.stringify(nuevas))
    },
    { deep: true },
  )

  const coleccionActiva = computed(() =>
    colecciones.value.find((c) => c.id === estadoJuego.value.coleccionIdActiva),
  )

  const preguntaActual = computed(() => {
    if (!coleccionActiva.value) return null
    return coleccionActiva.value.preguntas[estadoJuego.value.indicePregunta] || null
  })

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

  function eliminarPregunta(coleccionId: string, preguntaId: string) {
    const coleccion = colecciones.value.find((c) => c.id === coleccionId)
    if (coleccion) {
      coleccion.preguntas = coleccion.preguntas.filter((p) => p.id !== preguntaId)
    }
  }

  function editarPregunta(coleccionId: string, preguntaEditada: Pregunta) {
    const coleccion = colecciones.value.find((c) => c.id === coleccionId)
    if (coleccion) {
      const index = coleccion.preguntas.findIndex((p) => p.id === preguntaEditada.id)
      if (index !== -1) {
        coleccion.preguntas[index] = { ...preguntaEditada }
      }
    }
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
    eliminarPregunta,
    editarPregunta,
  }
})
