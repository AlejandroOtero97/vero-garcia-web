/* La conversación: recibe lo que escribió la persona y devuelve qué contestar. No toca la pantalla. */
import { CURSOS } from '../contenido.ts'
import { DATOS, type Dato } from './datos.ts'
import { entender, limpiar, parecidos } from './entender.ts'
import { conCursos, cursosDe, enumerar, NIVEL, nombreCurso, PEDIDO_VACIO, PRECIO, PRECIO_VARIOS, type Pedido } from './pedido.ts'
import { FRECUENTES } from './frecuentes.ts'
import { CHARLA, GUSTOS, TEMAS, type Accion } from './respuestas.ts'

/** Un botón del chat: manda un texto como si lo hubieran escrito, o hace algo. */
export type Opcion = { texto: string; accion?: Accion | 'preguntar' }
export type Mensaje = { de: 'persona' | 'ayudante'; texto: string; tema?: string; curso?: string; opciones?: Opcion[]; accion?: Accion }
export type Charla = {
  mensajes: Mensaje[]
  pedido: Pedido
  tema?: string
  /** Cursos que fue nombrando, para entender "¿puedo hacer los dos?". */
  nombrados?: string[]
  fallos: number
  /** Última pregunta que no se entendió, por si quiere mandársela a Vero. */
  suelta?: string
  guia?: 'gusto' | 'nivel'
}

const opcion = (id: string): Opcion => ({ texto: TEMAS[id].boton! })
const opciones = (ids: string[]) => ids.filter((id) => TEMAS[id]?.boton).map(opcion)
const DE_CURSOS: Opcion[] = CURSOS.map((c) => ({ texto: c.nombre }))
const SI = new Set('si,sii,sip,dale,bueno,obvio,claro,por favor,si por favor,si dale,si quiero,quiero,si gracias,ok dale,listo,de una,esta bien,si claro'.split(','))
const NO = new Set('no,nop,no gracias,nada,ninguno,ninguna,no quiero,ninguna de esas,no es eso'.split(','))

export const SALUDO: Mensaje = {
  de: 'ayudante',
  texto: 'Hola, soy el ayudante de Verónica. Las clases son online y las hacés cuando quieras. Escribime tu pregunta como te salga, o tocá una de estas:',
  opciones: opciones(FRECUENTES),
}
export const CHARLA_NUEVA: Charla = { mensajes: [SALUDO], pedido: PEDIDO_VACIO, fallos: 0 }

const POR_BOTON = new Map(Object.entries(TEMAS).flatMap(([id, t]) => (t.boton ? [[t.boton, id] as const] : [])))

function valor(clave: keyof typeof DATOS, curso?: string): string | null {
  const d = DATOS[clave] as Dato
  if (!d || typeof d === 'string') return d
  return (curso && d[curso]) || d.todos || null
}

const preguntaGusto: Mensaje = { de: 'ayudante', texto: '¡Vamos! Son dos preguntas. ¿Qué te gusta más?', opciones: GUSTOS.map(([texto]) => ({ texto })) }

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
  if (e.lugar) pedido.lugar = e.lugar
  if (e.nivel) pedido.nivel = e.nivel
  if (e.varios) pedido.varios = true
  // Si quiere hacer varios, los que nombra se suman; si no, vale el último que nombró.
  if (e.cursos.length) Object.assign(pedido, conCursos([...new Set([...e.cursos, ...(pedido.varios ? cursosDe(pedido) : [])])]))
  nueva.nombrados = [...new Set([...(charla.nombrados ?? []), ...e.cursos])]
  if (e.varios && !e.cursos.length && /\b(l[ao]s (dos|tres)|amb[ao]s|junt[ao]s)\b/.test(plano)) Object.assign(pedido, conCursos([...new Set([...cursosDe(pedido), ...nueva.nombrados.slice(/tres/.test(plano) ? -3 : -2)])]))
  const elegidos = cursosDe(pedido)
  const otros = CURSOS.filter((c) => !elegidos.includes(c.id)).map((c) => ({ texto: c.nombre }))
  const nombres = enumerar(elegidos.map((id) => nombreCurso(id)!))

  // En medio de las preguntas para elegir curso.
  if (charla.guia) {
    const gusto = GUSTOS.find(([t]) => t === texto)?.[1] ?? e.cursos[0]
    const nivel = Object.entries(NIVEL).find(([, t]) => t === texto)?.[0] ?? e.nivel
    const otraCosa = e.temas.some((t) => !['elegir', 'online', 'experiencia', 'lista'].includes(t))
    if (!otraCosa) {
      if (charla.guia === 'gusto' && gusto) {
        Object.assign(pedido, conCursos([...new Set([gusto, ...(pedido.varios ? elegidos : [])])]))
        nueva.guia = 'nivel'
        de({ texto: 'Muy buena elección. ¿Hiciste algo parecido alguna vez?', opciones: Object.values(NIVEL).map((t) => ({ texto: t })) })
        return nueva
      }
      if (charla.guia === 'nivel' && (nivel || SI.has(plano) || NO.has(plano))) {
        pedido.nivel = nivel ?? (SI.has(plano) ? 'algo' : 'cero')
        const id = pedido.curso!
        de({ texto: id === 'mixmedia' && pedido.nivel === 'formada' ? 'Para vos, el máster en Mix media: dura 1 año y es para quienes ya tienen formación.' : `Para vos, ${CURSOS.find((c) => c.id === id)!.nombre}.` })
        mensajes.push(ficha(id))
        de({ texto: '¿Le mandamos un mensaje a Vero? Ya anoté lo que me contaste.', accion: 'mensaje', opciones: opciones(['precio', 'materiales', 'elegir']) })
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

  let temas = plano === 'bien' ? ['bien'] : plano === 'te quiero' ? ['piropo'] : e.temas
  const social = temas[0]
  const antes = charla.mensajes.filter((m) => m.de === 'ayudante').pop()

  if (!temas.length && !e.cursos.length) {
    if (SI.has(plano)) {
      if (charla.tema === 'dosCursos' && plano !== 'listo' && otros.length) return de({ texto: '¿Cuál?', opciones: otros }), nueva
      if (antes?.accion) return de({ texto: 'Dale, tocá el botón:', accion: antes.accion }), nueva
      return de({ texto: '¡Dale! ¿Qué querés saber?', opciones: opciones(FRECUENTES) }), nueva
    }
    if (NO.has(plano) && charla.tema === 'dosCursos' && elegidos.length) return de({ texto: `Listo, anoté ${nombres}.`, accion: 'mensaje', opciones: opciones(['precio', 'materiales', 'duracion']) }), nueva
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
  temas = temas.filter((t) => TEMAS[t] || CHARLA[t])

  // Está eligiendo varios: se van sumando de a uno.
  if (!temas.length && e.cursos.length && charla.tema === 'dosCursos') {
    de({ texto: `Anotado: ${nombres}.${otros.length ? ' ¿Querés sumar otro?' : ''}`, accion: 'mensaje', opciones: otros })
    return nueva
  }

  // "¿Y el de resina?" sigue hablando de lo último que se preguntó.
  if (!temas.length && e.cursos.length && charla.tema && TEMAS[charla.tema]?.porCurso) temas = [charla.tema]

  if (!temas.length && e.cursos.length) {
    if (e.cursos.length > 3) de({ texto: `Anotado: ${nombres}.` })
    else e.cursos.forEach((id) => mensajes.push(ficha(id)))
    de({ texto: '¿Qué más querés saber?', opciones: opciones(['precio', 'materiales', 'online', 'inscripcion']) })
    nueva.tema = undefined
    return nueva
  }

  if (!temas.length) {
    if (e.lugar || e.nivel || e.nombre) {
      if (e.lugar) de({ texto: `Desde ${e.lugar} podés cursar sin problema: las clases son online. Quedan grabadas y hay un grupo de WhatsApp para consultas.` })
      else if (e.nombre) de({ texto: `¡Hola, ${e.nombre}!` })
      else de({ texto: 'Perfecto, lo anoto.' })
      de({ texto: '¿Qué más querés saber?', opciones: opciones(pedido.curso ? ['precio', 'materiales', 'inscripcion'] : ['lista', 'elegir', 'precio', 'materiales']) })
      return nueva
    }
    nueva.fallos = charla.fallos + 1
    nueva.suelta = texto
    const ids = parecidos(texto).filter((id) => TEMAS[id]?.boton)
    de({
      texto: nueva.fallos > 1 ? 'Para esa tampoco estoy preparado, perdón. Esto es lo que sé contestar:' : 'No estoy preparado para esa pregunta, pero podés usar alguna de estas:',
      opciones: [
        ...opciones([...new Set([...ids, ...(nueva.fallos > 1 ? ['lista', ...FRECUENTES] : FRECUENTES)])].slice(0, 6)),
        // Un "asdf" no tiene sentido mandárselo; una pregunta entera, sí.
        ...(e.largo >= 3 ? [{ texto: 'Preguntárselo a Vero', accion: 'preguntar' as const }] : []),
      ],
    })
    return nueva
  }

  const suelto = CHARLA[temas[0]]
  if (suelto) {
    de({ texto: suelto, opciones: opciones(FRECUENTES) })
    return nueva
  }

  if (temas.includes('elegir') && temas.length === 1 && !e.cursos.length) {
    nueva.guia = 'gusto'
    mensajes.push(preguntaGusto)
    return nueva
  }
  temas = temas.filter((t) => t !== 'elegir' || temas.length === 1)

  const curso = CURSOS.find((c) => c.id === pedido.curso)
  // De qué cursos habla: los que nombró recién o, si no, los que ya había elegido.
  const hablaDe = e.cursos.length ? e.cursos : elegidos
  const contextos = hablaDe.length ? hablaDe.map((id) => ({ curso: CURSOS.find((c) => c.id === id) })) : [{ curso: undefined }]
  let faltan: string[] = []
  let accion: Accion | undefined
  if (e.lugar && !temas.some((t) => ['donde', 'online', 'paises', 'presencial'].includes(t))) de({ texto: `Desde ${e.lugar} podés cursar sin problema, porque las clases son online.` })
  if (temas.includes('elegir')) e.cursos.slice(0, 2).forEach((id) => mensajes.push(ficha(id)))
  for (const id of temas) {
    const t = TEMAS[id]
    const sabe = t.sabe
    const datos = t.dato ? contextos.map((c) => valor(t.dato!, c.curso?.id)) : []
    // Con varios cursos, si falta el dato de alguno se le pregunta a Vero.
    const dato = datos.length > 0 && datos.every(Boolean)
    const partes = [...new Set([...(typeof sabe === 'function' ? contextos.map(sabe) : [sabe]), ...datos])].filter(Boolean)
    if (partes.length) de({ texto: partes.join(' '), tema: id })
    if (t.pide && !dato) faltan.push(t.pide)
    accion ??= t.accion === 'guia' ? undefined : t.accion
    if (id === 'inscripcion') pedido.anotarse = true
  }
  if (faltan.includes(PRECIO_VARIOS)) faltan = faltan.filter((f) => f !== PRECIO)
  if (faltan.length) {
    pedido.consultas = [...new Set([...pedido.consultas, ...faltan])]
    // Situaciones personales: se le pasa la frase tal cual, dice más que cualquier resumen.
    if (temas.some((t) => ['accesibilidad', 'chicos', 'ventas', 'regalo'].includes(t)) && !directo) pedido.duda = texto
    const deCurso = hablaDe.length && temas.every((t) => TEMAS[t].porCurso) ? ` de ${enumerar(hablaDe.map((id) => nombreCurso(id)!))}` : ''
    de({ texto: `${enumerar(faltan).replace(/^./, (l) => l.toUpperCase())}${deCurso}: eso te lo contesta Vero. Ya lo anoté en tu mensaje.` })
    accion ??= 'mensaje'
  }
  const ultima = temas[temas.length - 1]
  nueva.tema = temas.find((t) => TEMAS[t].porCurso) ?? ultima
  const pideCurso = !curso && temas.some((t) => TEMAS[t].porCurso)
  if (temas.includes('lista') || temas.includes('otras')) {
    mensajes[mensajes.length - 1].opciones = [...DE_CURSOS, opcion('elegir')]
  } else if (temas.includes('dosCursos')) {
    nueva.tema = 'dosCursos'
    de({
      texto: elegidos.length > 1 ? `Anoté ${nombres}. ¿Querés sumar otro?` : elegidos.length ? `Ya anoté ${nombres}. ¿Qué otro te interesa?` : '¿Cuáles te interesan? Tocá el primero:',
      accion: elegidos.length > 1 ? 'mensaje' : undefined,
      opciones: elegidos.length ? otros : [...otros, opcion('elegir')],
    })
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
