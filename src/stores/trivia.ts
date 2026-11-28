import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Coleccion, EstadoJuego, Pregunta } from '../types/trivia'

export type OpcionLetra = 'A' | 'B' | 'C' | 'D'

interface SyncPayload {
  colecciones?: Coleccion[]
  estadoJuego?: Partial<EstadoJuego>
  opcionesEliminadas5050?: OpcionLetra[]
}

const OPCIONES: OpcionLetra[] = ['A', 'B', 'C', 'D']
const STORAGE_COLECCIONES = 'trivia_colecciones'
const STORAGE_ESTADO = 'trivia_estado_juego'
const STORAGE_5050 = 'trivia_5050_eliminadas'
const CHANNEL_NAME = 'millonario_tv_sync'

function parseSafe<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function normalizarPregunta(raw: unknown, fallbackId: string): Pregunta | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>
  const enunciado = typeof obj.enunciado === 'string' ? obj.enunciado.trim() : ''
  const opcionA = typeof obj.opcion_a === 'string' ? obj.opcion_a.trim() : ''
  const opcionB = typeof obj.opcion_b === 'string' ? obj.opcion_b.trim() : ''
  const opcionC = typeof obj.opcion_c === 'string' ? obj.opcion_c.trim() : ''
  const opcionD = typeof obj.opcion_d === 'string' ? obj.opcion_d.trim() : ''
  const correctaRaw = typeof obj.correcta === 'string' ? obj.correcta.toUpperCase() : 'A'
  const correcta: OpcionLetra =
    correctaRaw === 'A' || correctaRaw === 'B' || correctaRaw === 'C' || correctaRaw === 'D'
      ? correctaRaw
      : 'A'

  if (!enunciado) return null

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : fallbackId,
    enunciado,
    opcion_a: opcionA,
    opcion_b: opcionB,
    opcion_c: opcionC,
    opcion_d: opcionD,
    correcta,
  }
}

function normalizarColecciones(raw: unknown, fallback: Coleccion[]): Coleccion[] {
  if (!Array.isArray(raw)) return fallback
  const limpias: Coleccion[] = []

  raw.forEach((item, colIdx) => {
    if (!item || typeof item !== 'object') return
    const obj = item as Record<string, unknown>
    const nombre =
      typeof obj.nombre === 'string' && obj.nombre.trim()
        ? obj.nombre.trim()
        : `Colección ${colIdx + 1}`
    const id =
      typeof obj.id === 'string' && obj.id.trim() ? obj.id : `col-${colIdx + 1}-${Date.now()}`
    const preguntasRaw = Array.isArray(obj.preguntas) ? obj.preguntas : []
    const preguntas: Pregunta[] = []

    preguntasRaw.forEach((pItem, pIdx) => {
      const normalizada = normalizarPregunta(pItem, `p-${id}-${pIdx + 1}`)
      if (normalizada) {
        preguntas.push(normalizada)
      }
    })

    limpias.push({ id, nombre, preguntas })
  })

  return limpias.length > 0 ? limpias : fallback
}

export const useTriviaStore = defineStore('trivia', () => {
  const channel =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null

  let aplicandoRemoto = false

  const coleccionesDefault: Coleccion[] = [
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
  ]

  const estadoDefault: EstadoJuego = {
    coleccionIdActiva: 'default-1',
    indicePregunta: 0,
    opcionPreseleccionada: null,
    revelarRespuesta: false,
    comodines: { cincuenta: false, publico: false, llamar: false },
  }

  const colecciones = ref<Coleccion[]>(
    normalizarColecciones(
      parseSafe<unknown>(
        typeof window !== 'undefined' ? localStorage.getItem(STORAGE_COLECCIONES) : null,
        coleccionesDefault,
      ),
      coleccionesDefault,
    ),
  )

  const estadoInicial = parseSafe<Partial<EstadoJuego>>(
    typeof window !== 'undefined' ? localStorage.getItem(STORAGE_ESTADO) : null,
    estadoDefault,
  )

  const estadoJuego = ref<EstadoJuego>({
    coleccionIdActiva: estadoInicial.coleccionIdActiva ?? colecciones.value[0]?.id ?? 'default-1',
    indicePregunta:
      typeof estadoInicial.indicePregunta === 'number' &&
      Number.isFinite(estadoInicial.indicePregunta)
        ? Math.max(0, Math.trunc(estadoInicial.indicePregunta))
        : 0,
    opcionPreseleccionada: estadoInicial.opcionPreseleccionada ?? null,
    revelarRespuesta: Boolean(estadoInicial.revelarRespuesta),
    comodines: {
      cincuenta: Boolean(estadoInicial.comodines?.cincuenta),
      publico: Boolean(estadoInicial.comodines?.publico),
      llamar: Boolean(estadoInicial.comodines?.llamar),
    },
  })

  const opcionesEliminadas5050 = ref<OpcionLetra[]>(
    parseSafe<OpcionLetra[]>(
      typeof window !== 'undefined' ? localStorage.getItem(STORAGE_5050) : null,
      [],
    ),
  )

  let ws: WebSocket | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null

  function aplicarEstadoRemoto(payload: SyncPayload) {
    aplicandoRemoto = true
    try {
      if (Array.isArray(payload.colecciones)) {
        colecciones.value = normalizarColecciones(payload.colecciones, colecciones.value)
      }
      if (payload.estadoJuego) {
        const idxRaw = Number(payload.estadoJuego.indicePregunta)
        Object.assign(estadoJuego.value, payload.estadoJuego, {
          indicePregunta: Number.isFinite(idxRaw)
            ? Math.max(0, Math.trunc(idxRaw))
            : estadoJuego.value.indicePregunta,
          comodines: {
            cincuenta: Boolean(
              payload.estadoJuego.comodines?.cincuenta ?? estadoJuego.value.comodines.cincuenta,
            ),
            publico: Boolean(
              payload.estadoJuego.comodines?.publico ?? estadoJuego.value.comodines.publico,
            ),
            llamar: Boolean(
              payload.estadoJuego.comodines?.llamar ?? estadoJuego.value.comodines.llamar,
            ),
          },
        })
      }
      if (Array.isArray(payload.opcionesEliminadas5050)) {
        opcionesEliminadas5050.value = payload.opcionesEliminadas5050.filter(
          (op): op is OpcionLetra => op === 'A' || op === 'B' || op === 'C' || op === 'D',
        )
      }
    } finally {
      queueMicrotask(() => {
        aplicandoRemoto = false
      })
    }
  }

  function emitirSync() {
    if (typeof window === 'undefined' || aplicandoRemoto) return

    const snapshotColecciones = JSON.parse(JSON.stringify(colecciones.value)) as Coleccion[]
    const snapshotEstado = JSON.parse(JSON.stringify(estadoJuego.value)) as EstadoJuego
    const snapshot5050 = [...opcionesEliminadas5050.value]

    try {
      localStorage.setItem(STORAGE_COLECCIONES, JSON.stringify(snapshotColecciones))
      localStorage.setItem(STORAGE_ESTADO, JSON.stringify(snapshotEstado))
      localStorage.setItem(STORAGE_5050, JSON.stringify(snapshot5050))
    } catch {
      // Ignorar si el almacenamiento local no está disponible
    }

    const mensaje: SyncPayload = {
      colecciones: snapshotColecciones,
      estadoJuego: snapshotEstado,
      opcionesEliminadas5050: snapshot5050,
    }

    channel?.postMessage(mensaje)

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(mensaje))
    }
  }

  function conectarWebSocket() {
    if (typeof window === 'undefined') return
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsUrl = `${protocol}//${window.location.host}/ws-trivia`
      const socket = new WebSocket(wsUrl)
      ws = socket

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(String(event.data)) as SyncPayload & Partial<EstadoJuego>
          if (
            data.estadoJuego ||
            Array.isArray(data.colecciones) ||
            Array.isArray(data.opcionesEliminadas5050)
          ) {
            aplicarEstadoRemoto(data)
          } else {
            aplicarEstadoRemoto({ estadoJuego: data })
          }
        } catch (err) {
          console.error('Error al procesar estado recibido por WebSocket:', err)
        }
      }

      socket.onclose = () => {
        if (ws === socket) ws = null
        if (!reconnectTimer) {
          reconnectTimer = setTimeout(() => {
            reconnectTimer = null
            conectarWebSocket()
          }, 2000)
        }
      }

      socket.onerror = () => {
        // Evitar ruido cuando /ws-trivia no está activo
      }
    } catch {
      ws = null
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_ESTADO && e.newValue) {
        aplicarEstadoRemoto({
          estadoJuego: parseSafe<Partial<EstadoJuego>>(e.newValue, estadoJuego.value),
        })
      }
      if (e.key === STORAGE_COLECCIONES && e.newValue) {
        aplicarEstadoRemoto({
          colecciones: parseSafe<Coleccion[]>(e.newValue, colecciones.value),
        })
      }
      if (e.key === STORAGE_5050 && e.newValue) {
        aplicarEstadoRemoto({
          opcionesEliminadas5050: parseSafe<OpcionLetra[]>(e.newValue, []),
        })
      }
    })

    if (channel) {
      channel.onmessage = (event: MessageEvent<SyncPayload>) => {
        if (!event.data) return
        aplicarEstadoRemoto(event.data)
      }
    }

    conectarWebSocket()
  }

  // Persistencia y sincronización automática
  watch(colecciones, emitirSync, { deep: true })
  watch(estadoJuego, emitirSync, { deep: true })
  watch(opcionesEliminadas5050, emitirSync, { deep: true })

  // Getters
  const coleccionActiva = computed(() => {
    const directa = colecciones.value.find((c) => c.id === estadoJuego.value.coleccionIdActiva)
    if (directa) return directa
    return colecciones.value[0] ?? null
  })

  const preguntaActual = computed(() => {
    const col = coleccionActiva.value
    if (!col || col.preguntas.length === 0) return null

    const idxRaw = Number(estadoJuego.value.indicePregunta)
    const idxValido = Number.isFinite(idxRaw)
      ? Math.min(Math.max(0, Math.trunc(idxRaw)), col.preguntas.length - 1)
      : 0

    return col.preguntas[idxValido] ?? null
  })

  function limpiarEstadoPregunta() {
    estadoJuego.value.opcionPreseleccionada = null
    estadoJuego.value.revelarRespuesta = false
    opcionesEliminadas5050.value = []
  }

  function calcularDosIncorrectas(correcta: OpcionLetra): OpcionLetra[] {
    const incorrectas: OpcionLetra[] = OPCIONES.filter((op) => op !== correcta)
    const mezcladas = [...incorrectas]

    for (let i = mezcladas.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const actual = mezcladas[i]
      const candidato = mezcladas[j]
      if (actual !== undefined && candidato !== undefined) {
        mezcladas[i] = candidato
        mezcladas[j] = actual
      }
    }

    return mezcladas.slice(0, 2).filter((op): op is OpcionLetra => op !== undefined)
  }

  // Acciones
  function crearColeccion(nombre: string) {
    const nueva: Coleccion = {
      id: Date.now().toString(),
      nombre: nombre.trim(),
      preguntas: [],
    }
    colecciones.value.push(nueva)
    if (!estadoJuego.value.coleccionIdActiva) {
      estadoJuego.value.coleccionIdActiva = nueva.id
      estadoJuego.value.indicePregunta = 0
    }
  }

  function agregarPregunta(coleccionId: string, pregunta: Omit<Pregunta, 'id'>) {
    const target = colecciones.value.find((c) => c.id === coleccionId)
    if (!target) return

    target.preguntas.push({
      ...pregunta,
      enunciado: pregunta.enunciado.trim(),
      opcion_a: pregunta.opcion_a.trim(),
      opcion_b: pregunta.opcion_b.trim(),
      opcion_c: pregunta.opcion_c.trim(),
      opcion_d: pregunta.opcion_d.trim(),
      id: Date.now().toString(),
    })

    if (estadoJuego.value.coleccionIdActiva === coleccionId && target.preguntas.length === 1) {
      estadoJuego.value.indicePregunta = 0
    }
  }

  function editarPregunta(coleccionId: string, preguntaEditada: Pregunta) {
    const coleccion = colecciones.value.find((c) => c.id === coleccionId)
    if (!coleccion) return
    const index = coleccion.preguntas.findIndex((p) => p.id === preguntaEditada.id)
    if (index !== -1) {
      coleccion.preguntas[index] = {
        ...preguntaEditada,
        enunciado: preguntaEditada.enunciado.trim(),
        opcion_a: preguntaEditada.opcion_a.trim(),
        opcion_b: preguntaEditada.opcion_b.trim(),
        opcion_c: preguntaEditada.opcion_c.trim(),
        opcion_d: preguntaEditada.opcion_d.trim(),
      }
    }
  }

  function eliminarPregunta(coleccionId: string, preguntaId: string) {
    const coleccion = colecciones.value.find((c) => c.id === coleccionId)
    if (!coleccion) return
    coleccion.preguntas = coleccion.preguntas.filter((p) => p.id !== preguntaId)

    if (estadoJuego.value.coleccionIdActiva === coleccionId) {
      if (coleccion.preguntas.length === 0) {
        estadoJuego.value.indicePregunta = 0
        limpiarEstadoPregunta()
      } else if (estadoJuego.value.indicePregunta >= coleccion.preguntas.length) {
        estadoJuego.value.indicePregunta = coleccion.preguntas.length - 1
        limpiarEstadoPregunta()
      }
    }
  }

  function seleccionarColeccion(id: string) {
    estadoJuego.value.coleccionIdActiva = id
    estadoJuego.value.indicePregunta = 0
    limpiarEstadoPregunta()
  }

  function preseleccionarOpcion(opcion: OpcionLetra) {
    if (opcionesEliminadas5050.value.includes(opcion)) return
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
      limpiarEstadoPregunta()
    }
  }

  function anteriorPregunta() {
    if (estadoJuego.value.indicePregunta > 0) {
      estadoJuego.value.indicePregunta--
      limpiarEstadoPregunta()
    }
  }

  function toggleRevelar() {
    estadoJuego.value.revelarRespuesta = !estadoJuego.value.revelarRespuesta
  }

  function toggleComodin(tipo: 'cincuenta' | 'publico' | 'llamar') {
    if (tipo === 'cincuenta') {
      const activar = !estadoJuego.value.comodines.cincuenta
      estadoJuego.value.comodines.cincuenta = activar

      if (activar && preguntaActual.value) {
        const eliminadas = calcularDosIncorrectas(preguntaActual.value.correcta)
        opcionesEliminadas5050.value = eliminadas

        if (
          estadoJuego.value.opcionPreseleccionada &&
          eliminadas.includes(estadoJuego.value.opcionPreseleccionada)
        ) {
          estadoJuego.value.opcionPreseleccionada = null
        }
      } else {
        opcionesEliminadas5050.value = []
      }
      return
    }

    estadoJuego.value.comodines[tipo] = !estadoJuego.value.comodines[tipo]
  }

  return {
    colecciones,
    estadoJuego,
    opcionesEliminadas5050,
    coleccionActiva,
    preguntaActual,
    crearColeccion,
    agregarPregunta,
    editarPregunta,
    eliminarPregunta,
    seleccionarColeccion,
    preseleccionarOpcion,
    siguientePregunta,
    anteriorPregunta,
    toggleRevelar,
    toggleComodin,
  }
})