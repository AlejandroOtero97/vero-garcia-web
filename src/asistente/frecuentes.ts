/** Lo más preguntado, con el texto de cada botón. Aparte, porque la portada lo necesita antes que el resto del chat. */
export const BOTONES = {
  precio: '¿Cuánto sale?',
  horarios: '¿Qué días y horarios hay?',
  online: '¿Cómo son las clases?',
  materiales: '¿Qué materiales necesito?',
  experiencia: '¿Tengo que saber pintar?',
  dosCursos: '¿Puedo hacer varios cursos?',
  elegir: 'Ayudame a elegir',
}

export const FRECUENTES = Object.keys(BOTONES) as (keyof typeof BOTONES)[]
