/*
 * Entiende preguntas escritas de cualquier manera, sin inteligencia artificial y sin conexión:
 *  1. limpia el texto y abre las abreviaturas de WhatsApp;
 *  2. compara las palabras por cómo suenan ("oraryos" = "horarios") y perdona errores de tipeo;
 *  3. busca qué temas, qué curso, qué lugar y cuánta experiencia nombró.
 */
import { CURSOS_CLAVES, LUGARES, NIVELES, TEMAS_CLAVES } from './claves.ts'

const ABREVIATURAS: Record<string, string> = {
  q: 'que', k: 'que', ke: 'que', qe: 'que', xq: 'porque', pq: 'porque', porq: 'porque', x: 'por', tmb: 'tambien', tb: 'tambien',
  cto: 'cuanto', cnto: 'cuanto', cuant: 'cuanto', kuanto: 'cuanto', info: 'informacion', inf: 'informacion', data: 'informacion',
  wsp: 'whatsapp', wpp: 'whatsapp', wasap: 'whatsapp', guasap: 'whatsapp', whats: 'whatsapp', wassap: 'whatsapp', wp: 'whatsapp',
  hs: 'hora', hrs: 'hora', sab: 'sabado', dom: 'domingo', finde: 'sabado', d: 'de', dnd: 'donde', dond: 'donde', aca: 'aqui', bs: 'buenos', as: 'aires',
  ba: 'buenos aires', bsas: 'buenos aires', cba: 'cordoba', mdq: 'mar del plata', pa: 'para', pal: 'para el', ntp: 'no te preocupes', ok: 'dale',
  oki: 'dale', okey: 'dale', grax: 'gracias', grasias: 'gracias', prof: 'profesora', profe: 'profesora', precios: 'precio', mp: 'mercadopago',
  virtual: 'online', virtuales: 'online', onlain: 'online', onlaine: 'online', '1er': 'primer', '1ra': 'primera',
}

export const limpiar = (texto: string) =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\$/g, ' precio ')
    .replace(/on[\s-]line/g, 'online')
    .replace(/mix[\s-]?media/g, 'mixmedia')
    .replace(/([a-z])\1{2,}/g, '$1')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((p) => ABREVIATURAS[p] ?? p)
    .join(' ')

/** Cómo suena una palabra: junta v y b, c, s y z, ll e y, y borra la h y los plurales. */
const guardados = new Map<string, string>()
export function sonido(p: string) {
  const ya = guardados.get(p)
  if (ya !== undefined) return ya
  let s = p
    .replace(/ch/g, 'X')
    .replace(/h/g, '')
    .replace(/v/g, 'b')
    .replace(/w/g, 'gu')
    .replace(/qu/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/q/g, 'k')
    .replace(/[zx]/g, 's')
    .replace(/gu(?=[ei])/g, 'G')
    .replace(/g(?=[ei])/g, 'j')
    .replace(/G/g, 'g')
    .replace(/ll|y/g, 'i')
    .replace(/n(?=[bp])/g, 'm')
    .replace(/(.)\1/g, '$1')
  if (s.length > 3) s = s.replace(/s$/, '')
  if (s.length > 4) s = s.replace(/e$/, '')
  guardados.set(p, s)
  return s
}

/** Letras de diferencia entre dos palabras; dar vuelta dos letras vecinas cuenta como una. */
export function distancia(a: string, b: string, tope: number) {
  if (Math.abs(a.length - b.length) > tope) return tope + 1
  let antes: number[] = []
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i]
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, antes[j - 2] + 1)
      nueva.push(v)
    }
    antes = fila
    fila = nueva
  }
  return fila[b.length]
}

/** Palabras que solas no dicen nada: suman poco. */
const DEBILES = new Set(
  'que como es son hay de del la el los las un una para por con en se me te lo a al y o si no mi tu su ya tengo tiene tienen puedo quiero queria hacer hace esta estan esto eso ese esa muy mas bien ser soy sos'.split(' '),
)
/** Palabras comunes que no hay que "corregir" hacia una clave parecida. */
const COMUNES = new Set(
  ('verlas verla verlo telar casa cosa cosas caso clase clases curso cursos taller pinta pinto pintar pintura nada todo toda todos todas algo alguien siempre nunca ahora antes despues luego mucho mucha poco poca otro otra otros otras cada ' +
    'desde hasta entre sobre porque cuando donde cual cuales quien quienes este estos estas aquel ella ellos nosotros ustedes usted aqui alli bueno buena buenas buenos malo mejor peor gran tarde ' +
    'gusta gustan gustaria encanta interesa quisiera necesito podria puede pueden tenes tenia estoy estaba fue era sido haber habia hago hice hacen dice dicen digo decir saber sabe sabes ' +
    'voy vas vamos van ir vivo vive viven hija hijo mama madre abuela nieta amiga marido senora mujer anos ano mes meses semana semanas dias dia solo sola nuevo nueva primera primer segundo parte tema lado ' +
    'tiempo vida mundo gente persona personas nombre mano manos ojos cabeza agua pared perro gato comida libro tela telas gracias favor perdon disculpa consulta pregunta duda saludos ' +
    'trabajo trabajar estudio estudiar aprender ensenar ayuda ayudar llamo llamar llama queda quedan quedar pasa pasar paso venir vengo viene sale salen salir caro cara barato ver vez veces menos ' +
    'tres cuatro cinco seis siete ocho nueve diez mil cien media medio final fin feliz linda lindo hermoso hermosa genial verdad mentira posta che viste onda').split(' '),
)

/** Nombres frecuentes, para reconocerlos en minúscula y no confundir a Marta con "martes". */
const NOMBRES = new Set(
  ('maria marta mirta susana graciela norma elsa beatriz silvia monica cristina patricia liliana alicia teresa ana rosa carmen marcela claudia adriana sandra andrea laura gabriela veronica carolina paula ' +
    'lucia sofia valeria natalia mariana florencia romina daniela alejandra viviana stella estela irma olga elena nora nelida hilda raquel delia gladys blanca juana julia amalia angela antonia ester esther ' +
    'miriam myriam noemi nilda nelly zulma mabel haydee lidia luisa josefa isabel ines cecilia karina lorena yanina vanesa soledad victoria camila agustina martina julieta micaela rocio belen pilar mercedes ' +
    'lourdes fernanda silvana fabiana roxana rosana nancy betty coca pocha chiche tita jorge carlos juan jose luis miguel ruben oscar hector ricardo roberto daniel eduardo alberto pablo diego martin').split(' '),
)

type Pieza = { exacta?: string; raiz?: string; texto: string; peso: number }
type Patron = { palabras: Pieza[]; orden: Pieza[]; peso: number }
const armar = (clave: string): Patron => {
  const palabras = clave.split(' ').map((p) => {
    const raiz = p.endsWith('*')
    const texto = raiz ? p.slice(0, -1) : p
    return { texto, peso: DEBILES.has(texto) ? 0.3 : 1, ...(raiz ? { raiz: sonido(texto + '#').slice(0, -1) } : { exacta: sonido(texto) }) }
  })
  return { palabras, orden: [...palabras].sort((a, b) => b.peso - a.peso), peso: palabras.reduce((s, p) => s + p.peso, 0) }
}
const compilar = (t: Record<string, string>) =>
  Object.entries(t).map(([id, claves]) => ({ id, patrones: claves.split(',').map((c) => c.trim()).filter(Boolean).map(armar) }))

const TEMAS = compilar(TEMAS_CLAVES)
const CURSOS = compilar(CURSOS_CLAVES)
const EXPERIENCIA = compilar(NIVELES)
const SITIOS = compilar(Object.fromEntries(LUGARES.map(([nombre, claves]) => [nombre, claves])))

const VOCABULARIO = new Map<string, boolean>() // sonido -> es raíz
for (const grupo of [TEMAS, CURSOS, SITIOS, EXPERIENCIA])
  for (const { patrones } of grupo)
    for (const { palabras } of patrones)
      for (const p of palabras) VOCABULARIO.set(p.raiz ? p.raiz + '*' : p.exacta!, Boolean(p.raiz))
const RAICES = [...VOCABULARIO].filter(([, r]) => r).map(([s]) => s.slice(0, -1))
const COMUNES_SONIDO = new Set([...COMUNES, ...DEBILES].map(sonido))

/** Claves con las que coincide una palabra escrita. Solo corrige las que no conoce. */
function coincidencias(palabra: string): Set<string> {
  const s = sonido(palabra)
  const r = new Set<string>()
  if (VOCABULARIO.has(s)) r.add(s)
  for (const raiz of RAICES) if (s.startsWith(raiz)) r.add(raiz + '*')
  if (r.size || s.length < 4 || COMUNES_SONIDO.has(s) || NOMBRES.has(palabra) || /\d/.test(s)) return r
  let mejor = s.length >= 8 ? 2 : 1
  for (const [clave, esRaiz] of VOCABULARIO) {
    const k = esRaiz ? clave.slice(0, -1) : clave
    if (k.length < 4 || (esRaiz && k.length < 5)) continue
    const d = Math.min(distancia(s, k, mejor), esRaiz ? distancia(s.slice(0, k.length), k, mejor) : 9, esRaiz ? distancia(s.slice(0, k.length - 1), k, mejor) : 9)
    if (d > mejor) continue
    // En palabras cortas, un error en la primera letra suele ser otra palabra.
    if (k.length < 6 && s[0] !== k[0]) continue
    if (d < mejor) r.clear()
    mejor = d
    r.add(clave)
  }
  return r
}

type Palabra = { texto: string; claves: Set<string> }
const leer = (texto: string): Palabra[] => limpiar(texto).split(' ').filter(Boolean).map((t) => ({ texto: t, claves: coincidencias(t) }))

/** Dónde aparecen las palabras de un patrón, o null si falta alguna. */
function ubicar(patron: Patron, frase: Palabra[], usadas: Set<number>): number[] | null {
  const lugares: number[] = []
  // Primero las que importan; el resto se busca lo más cerca posible.
  for (const p of patron.orden) {
    const clave = p.raiz ? p.raiz + '*' : p.exacta!
    let elegida = -1
    frase.forEach((f, n) => {
      if (!f.claves.has(clave) || lugares.includes(n) || (p.peso === 1 && usadas.has(n))) return
      if (elegida < 0 || (lugares.length && Math.abs(n - lugares[0]) < Math.abs(elegida - lugares[0]))) elegida = n
    })
    if (elegida < 0) return null
    lugares.push(elegida)
  }
  // Las palabras de una frase tienen que estar cerca entre sí.
  if (lugares.length > 1 && Math.max(...lugares) - Math.min(...lugares) > patron.palabras.length + 4) return null
  return lugares
}

function mejorDe(grupo: typeof TEMAS, frase: Palabra[], usadas: Set<number>, excepto: string[] = []) {
  let mejor: { id: string; puntos: number; lugares: number[] } | null = null
  for (const { id, patrones } of grupo) {
    if (excepto.includes(id)) continue
    for (const patron of patrones) {
      if (mejor && patron.peso <= mejor.puntos) continue
      const lugares = ubicar(patron, frase, usadas)
      if (lugares) mejor = { id, puntos: patron.peso, lugares }
    }
  }
  return mejor
}

// Palabras ya pasadas por `sonido`.
const VARIOS = /\b([2-9]|dos|tre|kuatro|sinko|seis|siet|oXo|nueb|bario|baria|multipl|muXo|muXa|par de|kuanto|kuanta) (de (los|esos|estos) )?(kurso|kursito|teknikatura|profesorado|taier)\b/
const JUNTOS = /\b(juntos|juntas|a la vez|ambos|ambas|los dos|las dos|los tres|las tres|mismo tiempo|tambien)\b/

const GENERALES = ['informacion', 'lista']
/** Charla: solo se contesta si no preguntó nada más. */
const SOCIALES = ['saludo', 'comoestas', 'bien', 'capaz', 'piropo', 'enojo', 'chiste', 'yo', 'fiestas', 'triste', 'aburrida', 'risa', 'gracias', 'chau']
const NO_ES_NOMBRE = new Set(
  'de del una un uno el la los las yo tu muy re medio principiante nueva nuevo grande mayor jubilada jubilado profesora docente maestra artista alumna mama madre abuela mujer hombre argentina uruguaya chilena paraguaya boliviana peruana venezolana colombiana cordobesa portena artesana ama vecina clienta interesada quien cero discapacitada sorda zurda diabetica diestra'.split(' '),
)

function buscarNombre(texto: string) {
  const m = texto.match(/\b(me llamo|mi nombre es|soy)\s+([\p{L}]{3,})/iu)
  if (!m) return undefined
  const [, forma, nombre] = m
  const plano = limpiar(nombre)
  if (NO_ES_NOMBRE.has(plano) || COMUNES.has(plano)) return undefined
  const mayuscula = nombre[0] !== nombre[0].toLowerCase() && texto !== texto.toUpperCase()
  if (/^soy$/i.test(forma) && !mayuscula && !NOMBRES.has(plano)) return undefined
  return nombre[0].toUpperCase() + nombre.slice(1).toLowerCase()
}

export type Entendido = {
  temas: string[]
  cursos: string[]
  /** Quiere hacer más de un curso. */
  varios?: boolean
  lugar?: string
  nivel?: string
  nombre?: string
  /** Cuántas palabras escribió, ya limpias. */
  largo: number
}

export function entender(texto: string): Entendido {
  const frase = leer(texto.slice(0, 600))
  const cursos: string[] = []
  const delCurso = new Set<number>()
  for (let i = 0; i < CURSOS.length; i++) {
    const c = mejorDe(CURSOS, frase, delCurso, cursos)
    if (!c || c.puntos < 1) break
    cursos.push(c.id)
    c.lugares.forEach((l) => delCurso.add(l))
  }
  const sitio = mejorDe(SITIOS, frase, new Set())
  const usadas = new Set<number>()
  const temas: string[] = []
  for (let i = 0; i < 6; i++) {
    const t = mejorDe(TEMAS, frase, usadas, temas)
    if (!t || t.puntos < 1) break
    temas.push(t.id)
    t.lugares.forEach((l) => frase[l].claves.size && !DEBILES.has(frase[l].texto) && usadas.add(l))
  }
  let serios = temas.filter((t) => !SOCIALES.includes(t))
  const edad = Number(limpiar(texto).match(/\b(?:tengo|tiene) (\d\d)\b/)?.[1])
  if (edad >= 55 && !serios.includes('edad')) serios.unshift('edad')
  const suelta = temas.find((t) => SOCIALES.includes(t) && t !== 'saludo' && t !== 'gracias')
  if (suelta && serios.every((t) => GENERALES.includes(t))) serios = []
  // "Quiero hacer 3 cursos", "velas y resina juntas".
  const plano = limpiar(texto)
  const cuantosHay = /\bcuantos? \w+ (hay|tienen|tenes|son|dan|das|dictan|ofrecen)\b/.test(plano)
  const pideVarios = !cuantosHay && VARIOS.test(frase.map((f) => sonido(f.texto)).join(' '))
  const nombraVarios = cursos.length > 1 && !/ o /.test(plano) && (JUNTOS.test(plano) || (/ y /.test(plano) && /\b(puedo|puede|podria|quiero|quisiera|gustaria) (hacer|anotar|estudiar|cursar|inscri)/.test(plano)))
  if ((pideVarios || nombraVarios) && !serios.includes('dosCursos')) serios.unshift('dosCursos')
  if (serios.includes('dosCursos')) {
    const pideConsejo = /recomend|elijo|elegir|no se cual/.test(plano)
    const seAnota = /\b(anot|inscri|reserv)/.test(plano)
    serios = pideConsejo ? ['elegir'] : ['dosCursos', ...serios.filter((t) => t !== 'dosCursos' && t !== 'lista' && (t !== 'inscripcion' || seAnota))]
  }
  // Lo general sobra cuando también preguntó algo concreto.
  for (const general of GENERALES) if (serios.length > 1) serios = serios.filter((t) => t !== general)
  if (/\bno (quiero|me gusta|se usar|entiendo)( \w+){0,2} online/.test(limpiar(texto)) && !serios.includes('presencial')) serios.unshift('presencial')
  if (serios.includes('presencial')) serios = serios.filter((t) => t !== 'donde' && t !== 'online')
  if (serios.length > 2) serios = serios.filter((t) => t !== 'online')
  serios = serios.slice(0, 3)
  const nivel = mejorDe(EXPERIENCIA, frase, new Set())
  return {
    temas: serios.length ? serios : cursos.length ? [] : suelta ? [suelta] : temas.slice(0, 1),
    cursos,
    varios: serios.includes('dosCursos') || pideVarios,
    lugar: sitio?.id,
    nivel: nivel && nivel.puntos >= 1 ? nivel.id : undefined,
    nombre: buscarNombre(texto),
    largo: frase.length,
  }
}

/** Temas que comparten alguna palabra con lo escrito, para ofrecer cuando no quedó claro. */
export function parecidos(texto: string, cuantos = 3) {
  const frase = leer(texto)
  return TEMAS.filter((t) => !SOCIALES.includes(t.id))
    .map(({ id, patrones }) => {
      let puntos = 0
      for (const { palabras } of patrones)
        for (const p of palabras) if (p.peso === 1 && frase.some((f) => f.claves.has(p.raiz ? p.raiz + '*' : p.exacta!))) puntos = Math.max(puntos, 1 / palabras.length)
      return { id, puntos }
    })
    .filter((t) => t.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, cuantos)
    .map((t) => t.id)
}
