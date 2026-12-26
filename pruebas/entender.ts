/* Frases como las escribe la gente y lo que el ayudante tiene que entender. Correr con `npm run prueba`. */
import { readFileSync } from 'node:fs'
import { entender } from '../src/asistente/entender.ts'

const lineas = readFileSync(new URL('./frases.txt', import.meta.url), 'utf8').split('\n')
let bien = 0
const mal: string[] = []
for (const linea of lineas) {
  if (!linea.trim() || linea.startsWith('#')) continue
  const [frase, esperado] = linea.split(' => ')
  const e = entender(frase)
  const hay = new Set([...e.temas, ...e.cursos.map((c) => '@' + c), e.lugar && '>' + e.lugar, e.nivel && 'n:' + e.nivel, e.nombre && 'soy:' + e.nombre, !e.temas.length && !e.cursos.length && 'nada'])
  // "nada" es que no entendió ningún tema ni curso; "a/b" acepta cualquiera de los dos.
  const ok = esperado
    .trim()
    .split(' + ')
    .every((x) => x.split('/').some((o) => hay.has(o)))
  if (ok) bien++
  else mal.push(`${frase}\n    esperaba ${esperado}; entendió ${[...hay].filter(Boolean).join(' ')}`)
}
console.log(`${bien} bien, ${mal.length} mal`)
if (mal.length) {
  console.log(mal.join('\n'))
  process.exitCode = 1
}

// Conversaciones enteras: que no se rompa, que siempre conteste y que el mensaje final sea exacto.
import { CHARLA_NUEVA, contestar } from '../src/asistente/charla.ts'
import { redactar } from '../src/asistente/pedido.ts'
import { CHARLA, TEMAS } from '../src/asistente/respuestas.ts'
import { TEMAS_CLAVES } from '../src/asistente/claves.ts'

const SIN_TEMA = ['saludo', 'gracias', 'chau', 'informacion']
for (const id of Object.keys(TEMAS_CLAVES)) if (!TEMAS[id] && !CHARLA[id] && !SIN_TEMA.includes(id)) throw new Error(`Falta la respuesta de "${id}"`)
for (const [id, t] of Object.entries(TEMAS)) for (const s of t.sigue ?? []) if (!TEMAS[s]) throw new Error(`"${id}" sigue con "${s}", que no existe`)

const charlar = (...frases: string[]) => frases.reduce(contestar, CHARLA_NUEVA)
for (const linea of lineas) {
  if (!linea.trim() || linea.startsWith('#')) continue
  const antes = CHARLA_NUEVA.mensajes.length + 1
  const c = charlar(linea.split(' => ')[0])
  const dicho = c.mensajes.slice(antes)
  const ultimo = dicho[dicho.length - 1]
  if (!dicho.length || dicho.some((m) => !m.texto || m.texto.includes('undefined')) || (!ultimo.opciones?.length && !ultimo.accion)) throw new Error(`Sin salida: ${linea}`)
}
// Cualquier cosa que escriban, nunca se rompe ni se queda sin respuesta.
const letras = 'aeioulnrstdcmpqbgvhzjxkñáé ¿?!.$0123456789😀 \n'
for (let i = 0; i < 300; i++) {
  let charla = CHARLA_NUEVA
  for (let k = 0; k < 4; k++) {
    const basura = [...Array(1 + ((i * 7 + k * 13) % 90))].map(() => [...letras][Math.floor(Math.random() * [...letras].length)]).join('')
    const opciones = charla.mensajes[charla.mensajes.length - 1].opciones ?? []
    const antes = charla.mensajes.length
    charla = contestar(charla, k % 2 && opciones.length ? opciones[i % opciones.length].texto : basura)
    const m = charla.mensajes[charla.mensajes.length - 1]
    if (charla.mensajes.length < antes + 2 || (!m.opciones?.length && !m.accion)) throw new Error(`Sin salida: ${basura}`)
    if (redactar(charla.pedido).includes('undefined')) throw new Error('Mensaje roto')
  }
}
console.log('Conversaciones: bien')
if (process.argv[2] === 'ver')
  for (const charla of [
    ['cuanto sale', 'velas', 'y resina?', 'soy Marta de cordoba', 'si'],
    ['no se cual elegir', 'Flores', 'no'],
    ['hola como andas', 'bien y vos?', 'vos quien sos', 'que dias y horarios hay', 'es presencial?', 'capital de francia', 'asdf'],
    ['hola info', 'precio y horario de textil online', 'puedo pagar en cuotas?', 'quiero anotarme'],
    ['mi nieta de 10 puede ir?', 'asdf qwer', 'zzzz'],
    ['tengo artrosis en las manos, puedo hacer country?'],
  ]) {
    const c = charlar(...charla)
    for (const m of c.mensajes.slice(1)) console.log(m.de === 'persona' ? `\n> ${m.texto}` : `  ${m.curso ? `[ficha ${m.curso}] ` : ''}${m.texto}${m.accion ? ` {${m.accion}}` : ''}${m.opciones ? '\n    ' + m.opciones.map((o) => `(${o.texto})`).join(' ') : ''}`)
    console.log('\n--- WhatsApp ---\n' + redactar(c.pedido) + '\n================')
  }
