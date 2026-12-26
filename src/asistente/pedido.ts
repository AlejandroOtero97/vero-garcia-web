import { CURSOS, whatsapp } from '../contenido.ts'

/** Lo que Vero necesita saber para contestar de una. Lo van completando el chat y el formulario. */
export type Pedido = {
  /** Id del curso, o 'nose' si pidió ayuda para elegir. */
  curso?: string
  /** Los demás, si le interesan varios. */
  tambien?: string[]
  /** Avisó que quiere hacer más de uno, aunque todavía no haya dicho cuáles. */
  varios?: boolean
  nivel?: string
  /** "el precio", "los días y horarios"... */
  consultas: string[]
  /** Lo que escribió con sus palabras. */
  duda: string
  nombre: string
  lugar: string
  anotarse: boolean
}

export const PEDIDO_VACIO: Pedido = { consultas: [], duda: '', nombre: '', lugar: '', anotarse: false }

export const NIVEL: Record<string, string> = {
  cero: 'Nunca lo hice, empiezo de cero',
  algo: 'Algo hice',
  formada: 'Ya tengo formación o doy clases',
}
export const PRECIO = 'el precio'
export const PRECIO_VARIOS = 'el precio por hacer varios cursos'
/** Lo que se puede marcar en el formulario. */
export const CONSULTAS = [PRECIO, 'las formas de pago', 'los materiales', 'cómo se ven las clases']

export const nombreCurso = (id?: string) => CURSOS.find((c) => c.id === id)?.nombre

/** Todos los cursos elegidos, en el orden de la página. */
export const cursosDe = (p: Pedido) => CURSOS.map((c) => c.id).filter((id) => id === p.curso || p.tambien?.includes(id))
export const conCursos = (ids: string[]): Partial<Pedido> => ({ curso: ids[0], tambien: ids.slice(1) })

const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
export const enumerar = (l: string[]) => (l.length < 2 ? (l[0] ?? '') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`)

/** El mensaje que le llega a Vero: un renglón por dato, para leerlo de un vistazo. */
export function redactar(p: Pedido) {
  const nombre = p.nombre.trim()
  const lugar = p.lugar.trim()
  const cursos = cursosDe(p).map((id) => nombreCurso(id)!)
  // Dijo que quiere varios pero nombró uno solo.
  const curso = enumerar(p.varios && cursos.length === 1 ? [cursos[0], 'algún curso más'] : cursos)
  // Preguntar el precio por varios ya incluye el precio.
  const consultas = p.consultas.filter((c) => c !== PRECIO || !p.consultas.includes(PRECIO_VARIOS))
  const saludo = `Hola Vero${nombre ? `, soy ${nombre}` : ''}${lugar ? `${nombre ? ',' : ', te escribo'} de ${lugar}` : ''}.`
  const quiere = p.anotarse
    ? `*Quiero anotarme${curso ? ` en ${curso}` : p.varios ? ' en más de un curso' : ''}.*`
    : curso
      ? `*Consulta por ${curso}.*`
      : p.curso === 'nose'
        ? `*Quiero que me ayudes a elegir ${p.varios ? 'los cursos' : 'un curso'}.*`
        : p.varios
          ? '*Quiero hacer más de un curso.*'
          : '*Tengo una consulta.*'
  const filas = [
    p.nivel && ['Experiencia', minuscula(NIVEL[p.nivel])],
    consultas.length && ['Quiero saber', enumerar(consultas)],
    p.duda.trim() && ['Mi pregunta', p.duda.trim()],
  ].filter((f): f is string[] => Array.isArray(f))
  return [saludo, quiere, ...filas.map(([t, v]) => `${t}: ${v}`)].join('\n')
}

export const enlace = (p: Pedido) => whatsapp(redactar(p))
