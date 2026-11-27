import OBSWebSocket from 'obs-websocket-js'

export const obs = new OBSWebSocket()
let conectado = false

export const conectarOBS = async (url = 'ws://127.0.0.1:4455', password = '') => {
  if (conectado) return
  try {
    await obs.connect(url, password)
    conectado = true
    console.log('Conectado exitosamente a OBS WebSocket')
  } catch (error) {
    console.warn('No se pudo conectar a OBS WebSocket:', error)
    conectado = false
  }
}

export const emitirCambioEstado = async (evento: string, datos: unknown) => {
  if (!conectado) return
  try {
    await obs.call('BroadcastCustomEvent', {
      eventData: {
        tipo: evento,
        payload: JSON.stringify(datos),
      },
    })
  } catch (error) {
    console.error('Error al emitir evento a OBS WebSocket:', error)
  }
}
