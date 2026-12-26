/* La conversación: recibe lo que escribió la persona y devuelve qué contestar. No toca la pantalla. */
import { CURSOS } from '../contenido.ts'
import { DATOS, type Dato } from './datos.ts'
import { entender, limpiar, parecidos } from './entender.ts'
import { enumerar, MODALIDAD, NIVEL, PEDIDO_VACIO, type Pedido } from './pedido.ts'
import { FRECUENTES, GUSTOS, TEMAS, type Accion } from './respuestas.ts'

/** Un botón del chat: manda un texto como si lo hubieran escrito, o hace algo. */
export type Opcion = { texto: string; accion?: Accion | 'preguntar' }
export type Mensaje = { de: 'persona' | 'ayudante'; texto: string; tema?: string; curso?: string; opciones?: Opcion[]; accion?: Accion }
export type Charla = {
  mensajes: Mensaje[]
  pedido: Pedido
  tema?: string
  fallos: number
  /** Última pregunta que no se entendió, por si quiere mandársela a Vero. */
  suelta?: string
  guia?: 'gusto' | 'nivel' | 'modalidad'
}

const opcion = (id: string): Opcion => ({ texto: TEMAS[id].boton! })
const opciones = (ids: string[]) => ids.filter((id) => TEMAS[id]?.boton).map(opcion)
const DE_CURSOS: Opcion[] = CURSOS.map((c) => ({ texto: c.nombre }))
const SI = new Set('si,sii,sip,dale,bueno,obvio,claro,por favor,si por favor,si dale,si quiero,quiero,si gracias,ok dale,listo,de una,esta bien,si claro'.split(','))
const NO = new Set('no,nop,no gracias,nada,ninguno,ninguna,no quiero,ninguna de esas,no es eso'.split(','))

export const SALUDO: Mensaje = {
  de: 'ayudante',
  texto: 'Hola, soy el ayudante automático de Vero. Escribime tu pregunta como te salga, o tocá una de estas:',
  opciones: opciones(FRECUENTES),
}
export const CHARLA_NUEVA: Charla = { mensajes: [SALUDO], pedido: PEDIDO_VACIO, fallos: 0 }

const POR_BOTON = new Map(Object.entries(TEMAS).flatMap(([id, t]) => (t.boton ? [[t.boton, id] as const] : [])))

function valor(clave: keyof typeof DATOS, curso?: string): string | null {
  const d = DATOS[clave] as Dato
  if (!d || typeof d === 'string') return d
  return (curso && d[curso]) || d.todos || null
}

const preguntaGusto: Mensaje = { de: 'ayudante', texto: '¡Vamos! Son tres preguntas. ¿Qué te gusta más?', opciones: GUSTOS.map(([texto]) => ({ texto })) }

function ficha(id: string): Mensaje {
  const c = CURSOS.find((x) => x.id === id)!
  return { de: 'ayudante', texto: `${c.detalle} ${id === 'sustentable' ? 'Es nueva y empieza en 2027.' : `Duración: ${c.duracion.charAt(0).toLowerCase() + c.duracion.slice(1)}.`}`, curso: id }
}

export function contestar(charla: Charla, texto: string): Charla {
  const mensajes: Mensaje[] = [...charla.mensajes.map((m) => (m.opciones ? { ...m, opciones: undefined } : m)), { de: 'persona', texto }]
  const de = (m: Omit<Mensaje, 'de'>) => mensajes.push({ de: 'ayudante', ...m })
  const pedido: Pedido = { ...charla.pedido, consultas: [...charla.pedido.consultas] }
  const nueva: Charla = { mensajes, pedido, tema: charla.tema, fallos: 0, guia: undefined }

  const directo = POR_BOTON.get(texto)
  const plano = limpiar(texto)
  const e = directo ? { temas: [directo], cursos: [], largo: 1 } as ReturnType<typeof entender> : entender(texto)

  // Se guarda todo lo que contó, para no volver a preguntarlo en el mensaje.
  if (e.nombre) pedido.nombre = e.nombre
  if (e.lugar) pedido.lugar = e.lugar.nombre
  if (e.modalidad && !(e.modalidad === 'taller' && ['bonzi', 'boedo'].includes(pedido.modalidad ?? ''))) pedido.modalidad = e.modalidad
  if (e.nivel) pedido.nivel = e.nivel
  if (e.momento) pedido.momento = e.momento
  if (e.cursos.length) pedido.curso = e.cursos[0]

  // En medio de las preguntas para elegir curso.
  if (charla.guia) {
    const gusto = GUSTOS.find(([t]) => t === texto)?.[1] ?? e.cursos[0]
    const nivel = Object.entries(NIVEL).find(([, t]) => t === texto)?.[0] ?? e.nivel
    const modo = Object.entries(MODALIDAD).find(([, t]) => t === texto)?.[0] ?? e.modalidad
    const otraCosa = e.temas.some((t) => !['elegir', 'online', 'donde', 'experiencia', 'lista'].includes(t))
    if (!otraCosa) {
      if (charla.guia === 'gusto' && gusto) {
        pedido.curso = gusto
        nueva.guia = 'nivel'
        de({ texto: 'Muy buena elección. ¿Hiciste algo parecido alguna vez?', opciones: Object.values(NIVEL).map((t) => ({ texto: t })) })
        return nueva
      }
      if (charla.guia === 'nivel' && (nivel || SI.has(plano) || NO.has(plano))) {
        pedido.nivel = nivel ?? (SI.has(plano) ? 'algo' : 'cero')
        nueva.guia = 'modalidad'
        de({ texto: 'Última: ¿dónde te gustaría cursar?', opciones: Object.values(MODALIDAD).map((t) => ({ texto: t })) })
        return nueva
      }
      if (charla.guia === 'modalidad' && (modo || /no se/.test(plano))) {
        pedido.modalidad = modo ?? 'nose'
        const id = pedido.curso!
        de({ texto: id === 'mixmedia' && pedido.nivel === 'formada' ? 'Para vos, el máster en Mix media: dura 1 año y es para quienes ya tienen formación.' : `Para vos, ${CURSOS.find((c) => c.id === id)!.nombre}.` })
        mensajes.push(ficha(id))
        de({ texto: '¿Le mandamos un mensaje a Vero? Ya anoté lo que me contaste.', accion: 'mensaje', opciones: opciones(['precio', 'horarios', 'elegir']) })
        nueva.tema = undefined
        return nueva
      }
      if (!e.temas.length && !e.cursos.length) {
        nueva.guia = charla.guia
        const anterior = charla.mensajes.filter((m) => m.opciones).pop()
        de({ texto: 'Esa no la entendí. Tocá la opción que más se parezca:', opciones: anterior?.opciones })
        return nueva
      }
    }
  }

  let temas = e.temas
  const social = temas[0]
  const antes = charla.mensajes.filter((m) => m.de === 'ayudante').pop()

  if (!temas.length && !e.cursos.length) {
    if (SI.has(plano)) {
      if (antes?.accion) return de({ texto: 'Dale, tocá el botón:', accion: antes.accion }), nueva
      return de({ texto: '¡Dale! ¿Qué querés saber?', opciones: opciones(FRECUENTES) }), nueva
    }
    if (NO.has(plano)) return de({ texto: 'Está bien. Si te queda alguna duda, escribila acá.', opciones: opciones(['lista', 'elegir', 'humano']) }), nueva
  }
  if (social === 'saludo') {
    de({ texto: e.nombre ? `¡Hola, ${e.nombre}! ¿Qué querés saber?` : '¡Hola! ¿Qué querés saber? Escribilo como te salga.', opciones: opciones(FRECUENTES) })
    return nueva
  }
  if (social === 'gracias' || social === 'chau') {
    de({ texto: 'De nada. Si querés, te dejo el mensaje para Vero ya armado.', accion: 'mensaje', opciones: opciones(['lista', 'precio', 'horarios']) })
    return nueva
  }
  if (social === 'informacion' && !e.cursos.length) {
    de({ texto: 'Sí, contame qué te interesa saber. Podés escribirlo o tocar una opción:', opciones: opciones(['lista', ...FRECUENTES]) })
    return nueva
  }
  temas = temas.filter((t) => TEMAS[t])

  // "¿Y el de resina?" sigue hablando de lo último que se preguntó.
  if (!temas.length && e.cursos.length && charla.tema && TEMAS[charla.tema]?.porCurso) temas = [charla.tema]

  if (!temas.length && e.cursos.length) {
    e.cursos.slice(0, 2).forEach((id) => mensajes.push(ficha(id)))
    de({ texto: '¿Qué más querés saber?', opciones: opciones(['precio', 'horarios', 'materiales', 'inscripcion']) })
    nueva.tema = undefined
    return nueva
  }

  if (!temas.length) {
    if (e.lugar || e.modalidad || e.nivel || e.momento || e.nombre) {
      if (e.lugar)
        de({
          texto: e.lugar.cerca
            ? `Desde ${e.lugar.nombre} podés ir al taller de Aldo Bonzi o al de Boedo, o cursar online desde tu casa.`
            : `Desde ${e.lugar.nombre} podés cursar online. Las clases quedan grabadas y hay un grupo de WhatsApp para consultas.`,
        })
      else if (e.nombre) de({ texto: `¡Hola, ${e.nombre}!` })
      else de({ texto: 'Perfecto, lo anoto.' })
      if (e.lugar && !e.lugar.cerca) pedido.modalidad ??= 'online'
      de({ texto: '¿Qué más querés saber?', opciones: opciones(pedido.curso ? ['precio', 'horarios', 'inscripcion'] : ['lista', 'elegir', 'precio', 'horarios']) })
      return nueva
    }
    nueva.fallos = charla.fallos + 1
    nueva.suelta = texto
    const ids = parecidos(texto).filter((id) => TEMAS[id]?.boton)
    de({
      texto:
        nueva.fallos > 1
          ? 'Esta tampoco la entendí, perdón. Lo mejor es que te conteste Vero. ¿Le mando tu pregunta tal como la escribiste?'
          : 'Esa no la entendí bien. ¿Es alguna de estas? Si no, se la mandamos a Vero tal como la escribiste.',
      opciones: [{ texto: 'Preguntárselo a Vero', accion: 'preguntar' }, ...opciones(nueva.fallos > 1 ? ['elegir', 'lista'] : [...new Set([...ids, ...FRECUENTES])].slice(0, 5))],
    })
    return nueva
  }

  if (temas.includes('elegir') && temas.length === 1 && !e.cursos.length) {
    nueva.guia = 'gusto'
    mensajes.push(preguntaGusto)
    return nueva
  }
  temas = temas.filter((t) => t !== 'elegir' || temas.length === 1)

  const curso = CURSOS.find((c) => c.id === pedido.curso)
  const ctx = { curso, modalidad: pedido.modalidad }
  const faltan: string[] = []
  let accion: Accion | undefined
  if (e.lugar && !temas.includes('donde') && !e.lugar.cerca) {
    pedido.modalidad ??= 'online'
    if (!temas.includes('online') && !temas.includes('paises')) de({ texto: `Desde ${e.lugar.nombre} podés cursar online, y las clases quedan grabadas.` })
  }
  if (temas.includes('elegir')) e.cursos.slice(0, 2).forEach((id) => mensajes.push(ficha(id)))
  for (const id of temas) {
    const t = TEMAS[id]
    const dato = t.dato && valor(t.dato, curso?.id)
    const partes = [typeof t.sabe === 'function' ? t.sabe(ctx) : t.sabe, dato].filter(Boolean)
    if (partes.length) de({ texto: partes.join(' '), tema: id })
    if (t.pide && !dato) faltan.push(t.pide)
    accion ??= t.accion === 'guia' ? undefined : t.accion
    if (id === 'inscripcion') pedido.anotarse = true
  }
  if (faltan.length) {
    pedido.consultas = [...new Set([...pedido.consultas, ...faltan])]
    // Situaciones personales: se le pasa la frase tal cual, dice más que cualquier resumen.
    if (temas.some((t) => ['accesibilidad', 'chicos', 'ventas', 'regalo'].includes(t)) && !directo) pedido.duda = texto
const deCurso = curso && temas.every((t) => TEMAS[t].porCurso) ? ` de ${curso.nombre}` : ''
    de({ texto: `${enumerar(faltan).replace(/^./, (l) => l.toUpperCase())}${deCurso}: eso te lo contesta Vero. Ya lo anoté en tu mensaje.` })
    accion ??= 'mensaje'
  }
  const ultima = temas[temas.length - 1]
  nueva.tema = temas.find((t) => TEMAS[t].porCurso) ?? ultima
  const pideCurso = !curso && temas.some((t) => TEMAS[t].porCurso)
  if (temas.includes('lista') || temas.includes('otras')) {
    mensajes[mensajes.length - 1].opciones = [...DE_CURSOS, opcion('elegir')]
  } else if (pideCurso) {
    de({ texto: '¿De qué curso?', opciones: [...DE_CURSOS, { texto: 'Ayudame a elegir' }] })
  } else {
    const sigue = [...new Set(temas.flatMap((t) => TEMAS[t].sigue ?? []))].filter((t) => !temas.includes(t) && !pedido.consultas.includes(TEMAS[t]?.pide ?? '-'))
    Object.assign(mensajes[mensajes.length - 1], { accion, opciones: opciones(sigue).slice(0, 3) })
  }
  // Con algo ya anotado para Vero, el botón de mandarlo queda siempre a mano.
  const final = mensajes[mensajes.length - 1]
  if (!pideCurso && !final.accion && (pedido.consultas.length || pedido.anotarse || pedido.duda)) final.accion = 'mensaje'
  if (!final.opciones?.length && !final.accion) final.opciones = opciones(['precio', 'horarios', 'inscripcion'])
  return nueva
}
