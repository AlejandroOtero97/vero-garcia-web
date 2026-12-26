/*
 * Qué contesta el ayudante. Solo dice lo que está confirmado; lo que falta sale de `datos.ts` y,
 * si todavía no está cargado, va como pregunta al mensaje para Vero.
 */
import { CURSOS, type Curso } from '../contenido.ts'
import { type Clave } from './datos.ts'
import { BOTONES } from './frecuentes.ts'
import { PRECIO, PRECIO_VARIOS } from './pedido.ts'

export type Contexto = { curso?: Curso }
export type Accion = 'mensaje' | 'guia' | 'mini' | 'instagram' | 'ingresar'
export type Tema = {
  /** Cómo se lee en un botón. Sin esto, no se ofrece. */
  boton?: string
  sabe?: string | ((c: Contexto) => string)
  /** Dato que completa Vero, y cómo se nombra en el mensaje. */
  dato?: Clave
  pide?: string
  /** La respuesta depende del curso. */
  porCurso?: boolean
  sigue?: string[]
  accion?: Accion
}

const cuantos = `${CURSOS.length} cursos`

export const TEMAS: Record<string, Tema> = {
  precio: { boton: BOTONES.precio, dato: 'precio', pide: PRECIO, porCurso: true, sigue: ['pagos', 'dosCursos', 'duracion', 'materiales'] },
  pagos: { boton: '¿Cómo se paga?', dato: 'pagos', pide: 'las formas de pago', sigue: ['precio', 'inscripcion'] },
  descuentos: { dato: 'descuentos', pide: 'si hay descuentos', sigue: ['precio', 'pagos'] },
  horarios: {
    boton: BOTONES.horarios,
    sabe: 'No hay días ni horarios fijos: las clases son online y quedan grabadas, así que las hacés cuando vos quieras.',
    sigue: ['online', 'duracion', 'precio'],
  },
  inicio: {
    boton: '¿Cuándo empiezan?',
    sabe: ({ curso }) =>
      curso?.id === 'sustentable' ? 'Arte sustentable es un curso nuevo y empieza en 2027.' : 'Cuando vos quieras. Las clases son online, así que podés empezar en cualquier momento del año.',
    sigue: ['inscripcion', 'duracion', 'precio'],
  },
  duracion: {
    boton: '¿Cuánto dura?',
    sabe: ({ curso }) => {
      if (curso?.id === 'sustentable') return 'Arte sustentable es una tecnicatura nueva. Las demás tecnicaturas duran 1 año, en 9 módulos.'
      if (curso) return `${curso.nombre}: ${curso.duracion.charAt(0).toLowerCase() + curso.duracion.slice(1)}.`
      return 'Las tecnicaturas duran 1 año y tienen 9 módulos. El profesorado de pintura decorativa dura 3 años (o 2, si hacés el intensivo) y el de mix media dura 2.'
    },
    sigue: ['precio', 'horarios', 'titulo'],
  },
  online: {
    boton: BOTONES.online,
    sabe: 'Las clases son online: las hacés desde tu casa, cuando vos quieras. Quedan grabadas y hay un grupo de WhatsApp para hacer consultas.',
    sigue: ['precio', 'materiales', 'presencial'],
  },
  plataforma: {
    sabe: 'Las clases son online y quedan grabadas, así que las mirás con calma y las veces que quieras. Además hay un grupo de WhatsApp para preguntar lo que no te salga.',
    dato: 'plataforma', pide: 'cómo se ven las clases', sigue: ['precio', 'materiales'],
  },
  grabadas: {
    boton: '¿Quedan grabadas?',
    sabe: 'Sí, las clases quedan grabadas. Las hacés cuando vos quieras y a tu ritmo.',
    sigue: ['precio', 'duracion', 'inscripcion'],
  },
  donde: {
    sabe: 'Las clases son online, así que las hacés desde tu casa, estés donde estés.',
    sigue: ['online', 'presencial', 'precio'],
  },
  presencial: {
    boton: '¿Hay clases presenciales?',
    sabe: 'Las clases son online y las hacés cuando vos quieras. Solo en ocasiones puntuales, si se junta un grupo, Vero da alguna clase presencial.',
    dato: 'direccion', pide: 'si se arma algún grupo presencial', sigue: ['online', 'precio'],
  },
  paises: { sabe: 'Sí, se puede desde cualquier país: las clases son online y quedan grabadas. Vero tiene alumnas en varios países de habla hispana.', sigue: ['pagos', 'materiales', 'precio'] },
  experiencia: {
    boton: BOTONES.experiencia,
    sabe: ({ curso }) =>
      curso?.id === 'mixmedia'
        ? 'Para el profesorado de mix media no te piden saber de antes. El máster de 1 año sí es para quienes ya tienen formación.'
        : 'No hace falta saber nada. Se empieza desde cero, paso a paso. Muchas alumnas llegan sin haber agarrado nunca un pincel.',
    sigue: ['elegir', 'materiales', 'precio'],
  },
  edad: {
    boton: '¿Hay límite de edad?',
    sabe: 'Nunca es tarde para empezar. Se arranca desde cero y Vero te va guiando. Si te preocupa la vista, el pulso o la computadora, contáselo en el mensaje.',
    sigue: ['elegir', 'online', 'materiales'],
  },
  chicos: { dato: 'edadMinima', pide: 'desde qué edad se puede', sigue: ['lista', 'horarios'] },
  hombres: { pide: 'si pueden cursar hombres', sigue: ['lista', 'horarios'] },
  materiales: { boton: BOTONES.materiales, dato: 'materiales', pide: 'los materiales', porCurso: true, sigue: ['precio', 'experiencia', 'inscripcion'] },
  titulo: {
    boton: '¿Dan título?',
    sabe: 'Sí. Recibís un título avalado por el Conservatorio Grassi. No es un título oficial: sirve para enseñar en talleres y espacios privados, pero no para dar clases en escuelas.',
    sigue: ['ensenar', 'duracion', 'precio'],
  },
  ensenar: {
    boton: '¿Después puedo dar clases?',
    sabe: 'Sí, en talleres y espacios privados. En escuelas no, porque el título no es oficial. La idea es que puedas vender lo que hacés, emprender o abrir tu propio taller. Para enseñar, lo más completo son los profesorados: pintura decorativa y mix media.',
    sigue: ['diferencia', 'duracion', 'precio'],
  },
  inscripcion: {
    boton: 'Quiero anotarme',
    sabe: 'Te anotás con Vero, por WhatsApp. Yo te armo el mensaje: son unas preguntas cortas y queda listo para mandar.',
    dato: 'inscripcion', accion: 'mensaje', sigue: ['precio', 'dosCursos', 'horarios'],
  },
  cupos: { sabe: 'Las clases son online y quedan grabadas, así que cada una va a su ritmo. Para consultar está el grupo de WhatsApp.', sigue: ['online', 'precio', 'presencial'] },
  claseSuelta: { boton: '¿Hay algo más corto?', sabe: 'Los cursos de la página duran 1 año o más.', dato: 'claseSuelta', pide: 'si hay clases sueltas o algo más corto', sigue: ['claseDePrueba', 'duracion'] },
  claseDePrueba: { sabe: 'En esta página podés probar gratis un mini taller de cada curso.', dato: 'claseDePrueba', pide: 'si hay una clase de prueba', accion: 'mini', sigue: ['elegir'] },
  recuperar: { sabe: 'No te perdés nada: las clases son online y quedan grabadas, así que las hacés cuando puedas.', sigue: ['duracion', 'precio', 'inscripcion'] },
  baja: { dato: 'baja', pide: 'qué pasa si dejo el curso', sigue: ['duracion', 'pagos'] },
  dosCursos: {
    boton: BOTONES.dosCursos,
    sabe: 'Sí, podés hacer más de uno. Las clases son online y quedan grabadas, así que no se te pisan los horarios y vas a tu ritmo con cada curso.',
    dato: 'dosCursos', pide: PRECIO_VARIOS, sigue: ['duracion', 'materiales', 'inscripcion'],
  },
  cambio: { dato: 'cambio', pide: 'si después puedo cambiar de curso', sigue: ['elegir', 'dosCursos'] },
  diferencia: {
    boton: '¿Tecnicatura o profesorado?',
    sabe: 'Las tecnicaturas duran 1 año y se enfocan en una sola técnica. Los profesorados son más largos y completos, pensados para enseñar después: hay de pintura decorativa y de mix media. El máster en mix media dura 1 año y es para quienes ya tienen formación.',
    sigue: ['elegir', 'titulo', 'precio'],
  },
  lista: { boton: '¿Qué cursos hay?', sabe: `Hay ${cuantos}. Tocá uno y te cuento:`, sigue: ['elegir'] },
  elegir: { boton: BOTONES.elegir, accion: 'guia' },
  quien: {
    boton: '¿Quién es Vero?',
    sabe: 'Verónica García enseña arte hace más de 25 años. Creó La Comarca, en Aldo Bonzi, y hace más de 13 años que da formaciones con el Conservatorio Grassi. Pasaron por sus clases más de 40 mil alumnas de 7 países.',
    sigue: ['lista', 'titulo'],
  },
  robot: { sabe: 'Soy el ayudante de Verónica. No soy una persona: soy un chat automático que contesta las dudas sobre sus cursos. Si algo no lo sé, te armo el mensaje para que te responda ella.', sigue: ['lista', 'precio', 'humano'] },
  humano: {
    boton: 'Quiero hablar con Vero',
    sabe: 'Vero contesta por WhatsApp. Te ayudo a armar el mensaje para que te pueda responder de una sola vez. Si preferís hablar, después le podés mandar un audio en ese mismo chat.',
    accion: 'mensaje',
  },
  redes: { sabe: 'En Instagram hay fotos de los trabajos: es @lacomarcagarcia.', accion: 'instagram', sigue: ['lista', 'elegir'] },
  ventas: { dato: 'ventas', pide: 'si vende trabajos ya hechos', sigue: ['lista'] },
  regalo: { sabe: '¡Qué lindo regalo!', dato: 'regalo', pide: 'cómo regalar un curso', sigue: ['lista', 'precio'] },
  accesibilidad: { sabe: 'Contáselo a Vero con confianza, así te dice cómo adaptarlo.', dato: 'accesibilidad', pide: 'cómo se adapta el curso a lo que necesito', sigue: ['online'] },
  factura: { dato: 'factura', pide: 'si hace factura', sigue: ['pagos'] },
  cuenta: { sabe: 'Para entrar, tocá "Ingresar", arriba de todo. Si te olvidaste la contraseña, ahí mismo podés pedir otra. No hace falta tener cuenta para consultar o anotarte.', accion: 'ingresar', sigue: ['inscripcion'] },
  eventos: { sabe: 'En 2026 Vero estuvo en Arte Argentino en San Pablo, con pintura en vivo, y en julio de 2027 vuelve a Brasil para la Mega Artesanal.', sigue: ['quien', 'lista'] },
  otras: { sabe: `Eso no está entre los ${cuantos} que da Vero. Estos son los que hay:`, sigue: ['elegir'] },
  prueba: { sabe: 'Podés probar gratis un mini taller de cada curso, acá mismo en la página.', accion: 'mini', sigue: ['elegir', 'lista'] },
}

/** Charla suelta. Siempre se ofrecen las preguntas frecuentes después. */
export const CHARLA: Record<string, string> = {
  comoestas: '¡Muy bien, gracias por preguntar! Soy el ayudante de Verónica. ¿Qué querés saber de los cursos?',
  bien: '¡Me alegro! ¿En qué te ayudo?',
  capaz: 'Te cuento sobre los cursos, te ayudo a elegir uno y te armo el mensaje para Vero. Podés preguntarme, por ejemplo:',
  piropo: '¡Gracias! Soy solo un ayudante automático, pero me pone contento. ¿Te ayudo con algún curso?',
  enojo: 'Perdón si no te ayudé bien. Probá con una de estas, o tocá "Escribirle a Vero" arriba y te contesta ella.',
  chiste: '¿Qué le dijo un pincel a otro? "Nos vemos a la vuelta de la tela". Mejor te cuento de los cursos:',
  yo: 'Soy un ayudante automático, así que no tengo edad ni casa. De lo que sí sé es de los cursos de Verónica:',
  fiestas: '¡Muchas gracias, igualmente! ¿Querés saber algo de los cursos?',
  triste: 'Lamento que estés pasando por eso. Ojalá tengas a alguien cerca para charlarlo. Si pintar o hacer algo con las manos te da ganas, te ayudo a elegir con qué empezar.',
  aburrida: '¡Eso tiene arreglo! Puedo ayudarte a elegir un curso, o podés probar uno de los mini talleres gratis de esta página.',
  risa: '¡Qué bueno! ¿Te ayudo con algo de los cursos?',
}


/** Gustos para elegir curso, y a cuál lleva cada uno. */
export const GUSTOS: [string, string][] = [
  ['Flores', 'pinceladas'],
  ['Animales y cosas de campo', 'country'],
  ['Ropa y telas', 'textil'],
  ['Colores y texturas', 'abstracta'],
  ['Velas', 'velas'],
  ['Resina y bandejas', 'resina'],
  ['Reciclar y decorar envases', 'sustentable'],
  ['Papel, objetos y mezclas', 'mixmedia'],
  ['Un poco de todo', 'decorativa'],
]
