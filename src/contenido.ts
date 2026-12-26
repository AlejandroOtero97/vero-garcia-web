// Todos los textos y datos que cambian seguido viven acá.

export const INSTAGRAM = 'https://www.instagram.com/lacomarcagarcia/'
export const NOTA =
  'https://buenasnoticias.uy/noticia/de-aldo-bonzi-al-mundo-la-profesora-de-arte-que-formo-a-mas-de-40-mil-alumnas'

/** Atributos de los enlaces que salen del sitio. */
export const externo = { target: '_blank', rel: 'noopener noreferrer' }

export const whatsapp = (mensaje: string) =>
  `https://wa.me/5491131766456?text=${encodeURIComponent(mensaje)}`

export type Curso = {
  id: string
  nombre: string
  duracion: string
  detalle: string
  nivel: 'profesorado' | 'tecnicatura'
  /** `nombre` es el archivo en src/img. `centro` corrige el encuadre. */
  fotos: { nombre: string; alt: string; centro?: string }[]
  nuevo?: string
}

export const CURSOS: Curso[] = [
  {
    id: 'decorativa',
    nivel: 'profesorado',
    nombre: 'Pintura decorativa',
    duracion: 'Profesorado de 3 años, o intensivo de 2',
    detalle:
      'El recorrido más completo. Vas perfeccionando técnica tras técnica y terminás con herramientas para dar tus propios talleres.',
    fotos: [
      { nombre: 'decorativa', alt: 'Cuadro redondo con hortensias violetas pintadas sobre papel de libro, con una jaulita y una llave' },
      { nombre: 'decorativa-2', alt: 'Corazón de madera pintado con flores de Navidad rojas, junto a la paleta', centro: '50% 80%' },
    ],
  },
  {
    id: 'country',
    nivel: 'tecnicatura',
    nombre: 'Pintura country',
    duracion: '1 año, 9 módulos',
    detalle:
      'Vacas, gallinas, ositos y todo lo que te imagines, pintado sobre madera. Se empieza sin saber nada.',
    fotos: [
      { nombre: 'country', alt: 'Tabla de cocina country con una vaca, un chanchito y una gallina pintados con flores' },
      { nombre: 'country-2', alt: 'Gallina country amarilla a lunares, con un corazón' },
      { nombre: 'country-3', alt: 'Corazón de madera con un zapallo y un pájaro azul' },
      { nombre: 'country-4', alt: 'Osito con una estrella de globo sobre fondo azul' },
    ],
  },
  {
    id: 'pinceladas',
    nivel: 'tecnicatura',
    nombre: 'Pinceladas',
    duracion: '1 año, 9 módulos',
    detalle: 'Flores a mano alzada: rosas, margaritas, tulipanes. Aprendés a manejar el pincel y a componer.',
    fotos: [
      { nombre: 'pinceladas', alt: 'Cuadro con tres hibiscos grandes, en rosa viejo, crema y magenta', centro: '50% 30%' },
      { nombre: 'pinceladas-2', alt: 'Una alumna sonríe con su cuadro de hibiscos en la mano', centro: '60% 50%' },
    ],
  },
  {
    id: 'textil',
    nivel: 'tecnicatura',
    nombre: 'Pintura textil',
    duracion: '1 año, 9 módulos',
    detalle: 'Pintura sobre tela, símil bordado mexicano, relieves, shablones, shibori y ecoprint.',
    fotos: [
      { nombre: 'textil', alt: 'Individuales de jean pintados con flores que imitan un bordado mexicano', centro: '0 60%' },
      { nombre: 'textil-2', alt: 'Bolso de tela crudo con estampa y flecos' },
      { nombre: 'textil-3', alt: 'Secado de individuales de jean recién pintados' },
    ],
  },
  {
    id: 'abstracta',
    nivel: 'tecnicatura',
    nombre: 'Pintura abstracta',
    duracion: '1 año, 9 módulos',
    detalle: 'Color, forma, textura y composición para soltarte y encontrar tu manera de pintar.',
    fotos: [
      { nombre: 'abstracta', alt: 'Disco con textura en relieve, turquesa con bordes cobre' },
      { nombre: 'abstracta-2', alt: 'El disco turquesa en un jardín, entre plantas y frascos', centro: '40% 50%' },
    ],
  },
  {
    id: 'mixmedia',
    nivel: 'profesorado',
    nombre: 'Mix media',
    duracion: 'Profesorado de 2 años, o máster de 1',
    detalle: 'Pintura, papel, texturas y objetos en una misma obra. El máster es para quienes ya tienen formación.',
    fotos: [
      { nombre: 'mixmedia', alt: 'Mesa de jardín con frascos, una canasta de tela y un plato decorados con flores', centro: '50% 62%' },
      { nombre: 'mixmedia-2', alt: 'Mesa con sombrero, bota y frascos intervenidos con papel y flores', centro: '30% 50%' },
      { nombre: 'mixmedia-3', alt: 'Macetas, frascos y portavelas decorados con texturas naturales' },
    ],
  },
  {
    id: 'velas',
    nivel: 'tecnicatura',
    nombre: 'Velas',
    duracion: '1 año, 9 módulos',
    detalle: 'Desde las clásicas hasta las que parecen un postre. Materiales, técnicas y procesos.',
    fotos: [
      { nombre: 'velas', alt: 'Dos velas artesanales: una parece un trago con hielo y la otra un muffin con una cereza', centro: '50% 76%' },
      { nombre: 'velas-2', alt: 'Velas y difusores sobre una bandeja, al lado de una bañera' },
    ],
  },
  {
    id: 'resina',
    nivel: 'tecnicatura',
    nombre: 'Resina',
    duracion: '1 año, 9 módulos',
    detalle: 'Transparencias, colores y objetos encapsulados para hacer piezas únicas.',
    fotos: [
      { nombre: 'resina', alt: 'Bandeja de resina transparente con hojas y flores secas adentro' },
      { nombre: 'resina-2', alt: 'Obra en resina fucsia con flores, perlas y objetos encapsulados' },
    ],
  },
  {
    id: 'sustentable',
    nivel: 'tecnicatura',
    nombre: 'Arte sustentable',
    duracion: 'Empieza en 2027',
    detalle: 'Envases, cartones y botellas que iban a la basura, convertidos en piezas de arte.',
    fotos: [
      { nombre: 'sustentable', alt: 'Botella y frascos de vidrio reciclados y decorados, junto a cajones de madera envejecida' },
      { nombre: 'sustentable-2', alt: 'Cajones de madera reciclada con sellos y flores de arpillera' },
    ],
    nuevo: 'Nueva',
  },
]

export const PREGUNTAS = [
  {
    p: '¿Tengo que saber pintar para anotarme?',
    r: 'No. Las tecnicaturas arrancan desde cero. El máster en mix media es el único pensado para quienes ya tienen formación.',
  },
  {
    p: '¿Cuándo empiezan los cursos?',
    r: 'Cuando quieras. Doy clases todo el año, así que podés sumarte en cualquier momento. Arte sustentable es nueva y empieza en 2027.',
  },
  {
    p: '¿Puedo cursar si vivo lejos?',
    r: 'Sí. Más de la mitad de mis alumnas cursa online, desde distintos puntos de Argentina y desde otros países de habla hispana.',
  },
  {
    p: '¿Qué título recibo?',
    r: 'Un título avalado por el Conservatorio Grassi, del que mi taller es adherido. No es un título oficial y no habilita para dar clases en escuelas: está pensado para enseñar en talleres y espacios privados.',
  },
]
