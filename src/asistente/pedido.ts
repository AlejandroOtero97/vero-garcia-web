import { CURSOS, whatsapp } from '../contenido.ts'

/** Lo que Vero necesita saber para contestar de una. Lo van completando el chat y el formulario. */
export type Pedido = {
  /** Id del curso, o 'nose' si pidió ayuda para elegir. */
  curso?: string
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
/** Lo que se puede marcar en el formulario. */
export const CONSULTAS = ['el precio', 'las formas de pago', 'los materiales', 'cómo se ven las clases']

export const nombreCurso = (id?: string) => CURSOS.find((c) => c.id === id)?.nombre

const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
export const enumerar = (l: string[]) => (l.length < 2 ? (l[0] ?? '') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`)

/** El mensaje que le llega a Vero: un renglón por dato, para leerlo de un vistazo. */
export function redactar(p: Pedido) {
  const nombre = p.nombre.trim()
  const lugar = p.lugar.trim()
  const curso = nombreCurso(p.curso)
  const saludo = `Hola Vero${nombre ? `, soy ${nombre}` : ''}${lugar ? `${nombre ? ',' : ', te escribo'} de ${lugar}` : ''}.`
  const quiere = p.anotarse
    ? `*Quiero anotarme${curso ? ` en ${curso}` : ''}.*`
    : curso
      ? `*Consulta por ${curso}.*`
      : p.curso === 'nose'
        ? '*Quiero que me ayudes a elegir un curso.*'
        : '*Tengo una consulta.*'
  const filas = [
    p.nivel && ['Experiencia', minuscula(NIVEL[p.nivel])],
    p.consultas.length && ['Quiero saber', enumerar(p.consultas)],
    p.duda.trim() && ['Mi pregunta', p.duda.trim()],
  ].filter((f): f is string[] => Array.isArray(f))
  return [saludo, quiere, ...filas.map(([t, v]) => `${t}: ${v}`)].join('\n')
}

export const enlace = (p: Pedido) => whatsapp(redactar(p))
