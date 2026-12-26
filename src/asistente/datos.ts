/*
 * Datos que Vero tiene que completar. Mientras un dato esté en null, el ayudante avisa que lo
 * contesta ella y lo agrega solo al mensaje de WhatsApp. Al completarlo, lo empieza a contestar.
 *
 * Se puede poner un texto para todos los cursos:
 *     precio: 'Todos los cursos salen tanto por mes.',
 * o uno por curso (los que falten usan `todos`, si está):
 *     precio: { velas: 'Velas sale tanto por mes.', resina: '...', todos: '...' },
 */
export type Dato = string | null | { [curso: string]: string }

export const DATOS = {
  precio: null,
  pagos: null,
  materiales: null,
  inscripcion: null,
  direccion: null, // de los grupos presenciales
  claseSuelta: null,
  claseDePrueba: null,
  edadMinima: null,
  baja: null,
  plataforma: null,
  dosCursos: null, // precio por hacer varios
  cambio: null,
  ventas: null,
  regalo: null,
  descuentos: null,
  accesibilidad: null,
  factura: null,
} satisfies Record<string, Dato>

export type Clave = keyof typeof DATOS
