import type { Mancha } from './Salpicado'

// Tonos sobre fondo claro y sobre fondo oscuro, del más suave al más fuerte.
const NIEBLA = '#dbe3ed'
const CIELO = '#bcd0e4'
const AZUL = '#7fa1c6'
const JEAN = '#2c5180'
const TINTA = '#16181d'
const HONDO = '#274466'
const VIVO = '#4a7ab0'

export const PORTADA: Mancha[] = [
  { forma: 'estallido', x: 8, y: 72, r: 200, tono: CIELO, semilla: 11 },
  { forma: 'rafaga', x: 101, y: 97, r: 130, tono: AZUL, semilla: 12, hacia: -166 },
  { forma: 'gotas', x: 70, y: 92, r: 170, tono: CIELO, semilla: 13 },
  { forma: 'gotas', x: 22, y: 60, r: 130, tono: JEAN, semilla: 14 },
]

export const SOBRE: Mancha[] = [
  { forma: 'estallido', x: 97, y: 9, r: 330, tono: CIELO, semilla: 21 },
  { forma: 'gotas', x: 95, y: 25, r: 105, tono: JEAN, semilla: 22 },
  { forma: 'rafaga', x: 101, y: 92, r: 210, tono: AZUL, semilla: 23, hacia: 184 },
]

export const CURSOS: Mancha[] = [
  { forma: 'rafaga', x: 100, y: 1, r: 300, tono: AZUL, semilla: 31, hacia: 158 },
  { forma: 'estallido', x: 1, y: 34, r: 260, tono: NIEBLA, semilla: 32 },
  { forma: 'gotas', x: 99, y: 58, r: 190, tono: CIELO, semilla: 33 },
  { forma: 'estallido', x: 98, y: 97, r: 240, tono: CIELO, semilla: 34 },
  { forma: 'gotas', x: 2, y: 88, r: 130, tono: JEAN, semilla: 35 },
]

export const PINTAR: Mancha[] = [
  { forma: 'estallido', x: 99, y: 88, r: 330, tono: CIELO, semilla: 81 },
  { forma: 'gotas', x: 52, y: 12, r: 150, tono: AZUL, semilla: 82 },
  { forma: 'rafaga', x: 101, y: 6, r: 170, tono: JEAN, semilla: 83, hacia: 160 },
  { forma: 'gotas', x: 2, y: 94, r: 150, tono: CIELO, semilla: 84 },
]

export const CURSADA: Mancha[] = [
  { forma: 'estallido', x: 100, y: 1, r: 260, tono: NIEBLA, semilla: 41 },
  { forma: 'rafaga', x: 101, y: 2, r: 170, tono: AZUL, semilla: 42, hacia: 178 },
  { forma: 'estallido', x: 0, y: 100, r: 230, tono: CIELO, semilla: 43 },
  { forma: 'gotas', x: 98, y: 97, r: 140, tono: JEAN, semilla: 44 },
]

export const EGRESADAS: Mancha[] = [
  { forma: 'estallido', x: 6, y: 9, r: 300, tono: CIELO, semilla: 51 },
  { forma: 'rafaga', x: 20, y: 2, r: 190, tono: JEAN, semilla: 52, hacia: 26 },
  { forma: 'gotas', x: 97, y: 60, r: 200, tono: AZUL, semilla: 53 },
  { forma: 'estallido', x: 62, y: 98, r: 210, tono: NIEBLA, semilla: 54 },
]

export const PREGUNTAS: Mancha[] = [
  { forma: 'estallido', x: 14, y: 80, r: 310, tono: CIELO, semilla: 61 },
  { forma: 'gotas', x: 27, y: 80, r: 110, tono: TINTA, semilla: 62 },
]

export const CONTACTO: Mancha[] = [
  { forma: 'estallido', x: 84, y: 48, r: 460, tono: HONDO, semilla: 71 },
  { forma: 'rafaga', x: 99, y: 96, r: 270, tono: VIVO, semilla: 72, hacia: -152 },
  { forma: 'gotas', x: 82, y: 20, r: 130, tono: '#a9c4de', semilla: 73 },
]
