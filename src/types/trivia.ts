export interface Pregunta {
  id: string
  enunciado: string
  opcion_a: string
  opcion_b: string
  opcion_c: string
  opcion_d: string
  correcta: 'A' | 'B' | 'C' | 'D'
}

export interface Coleccion {
  id: string
  nombre: string
  preguntas: Pregunta[]
}

export interface EstadoJuego {
  coleccionIdActiva: string | null
  indicePregunta: number
  opcionPreseleccionada: 'A' | 'B' | 'C' | 'D' | null
  revelarRespuesta: boolean
  comodines: {
    cincuenta: boolean // Elimina dos opciones al azar evitando eliminar la opción correcta
    publico: boolean // Permite que la gente vote por una alternativa
    llamar: boolean // Permite consultar a una persona específica por esta pregunta
  }
}
