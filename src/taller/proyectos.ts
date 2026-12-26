/*
 * Un mini taller por curso. Cada uno arma una obra real de Vero en pocos pasos: la última etapa
 * es siempre la foto de la obra terminada.
 *
 * Las etapas son imágenes de 800x1000 en `etapas/`: `velas-0.webp` es la mesa vacía, `velas-1.webp`
 * queda después del primer paso, y así. `velas-p0.webp` es la pieza suelta que se apoya en el paso 1.
 */

export type Gesto =
  /** Una pieza que se deja caer en su lugar. */
  | 'apoyar'
  /** Pasar una herramienta por encima. */
  | 'pintar'
  /** Un líquido que sube o se extiende. */
  | 'volcar'
  | 'shablon'
  | 'papeles'
  | 'desmoldar'
  | 'encender'

export type Herramienta = 'pincel' | 'espatula' | 'esponja' | 'calor' | 'jarra' | 'fosforo'

export type Paso = {
  gesto: Gesto
  titulo: string
  /** Texto del botón que hace el paso por la persona. */
  boton: string
  herramienta?: Herramienta
  /** Color de la pintura, la cera o la resina. */
  color?: string
  /** Solo para volcar: la cera sube dentro del molde, la resina se extiende. */
  modo?: 'sube' | 'extiende'
}

export type Proyecto = {
  /** El mismo id del curso en `contenido.ts`. */
  id: string
  obra: string
  pasos: Paso[]
  /** Se pinta al óleo de punta a punta, con el motor de pinceladas. */
  oleo?: boolean
  /** Dónde está la mecha, para la llama. */
  mecha?: { x: number; y: number }
}

export const PROYECTOS: Proyecto[] = [
  {
    id: 'velas',
    obra: 'Vela muffin',
    mecha: { x: 604, y: 312 },
    pasos: [
      { gesto: 'apoyar', titulo: 'Apoyá el pirotín', boton: 'Apoyar el pirotín' },
      { gesto: 'volcar', titulo: 'Volcá la cera', boton: 'Volcar la cera', herramienta: 'jarra', color: '#8c3a33', modo: 'sube' },
      { gesto: 'apoyar', titulo: 'Tirale los chips', boton: 'Tirar los chips' },
      { gesto: 'apoyar', titulo: 'Y arriba, la cereza', boton: 'Poner la cereza' },
      { gesto: 'encender', titulo: 'Encendela', boton: 'Encender la vela', herramienta: 'fosforo' },
    ],
  },
  {
    id: 'pinceladas',
    obra: 'Hibiscos',
    oleo: true,
    pasos: [{ gesto: 'pintar', titulo: 'Pasá el pincel por la tela', boton: 'Que lo termine el pincel', herramienta: 'pincel' }],
  },
  {
    id: 'country',
    obra: 'Corazón con calabaza',
    pasos: [
      { gesto: 'apoyar', titulo: 'Apoyá el corazón de madera', boton: 'Apoyar el corazón' },
      { gesto: 'pintar', titulo: 'Dale una base clara', boton: 'Pintar la base', herramienta: 'pincel', color: '#e6e6d6' },
      { gesto: 'shablon', titulo: 'Estampá el alambre con el shablón', boton: 'Estampar el alambre' },
      { gesto: 'pintar', titulo: 'Pintá la calabaza y el pajarito', boton: 'Pintar la calabaza', herramienta: 'pincel', color: '#c8452c' },
    ],
  },
  {
    id: 'resina',
    obra: 'Bandeja con flores secas',
    pasos: [
      { gesto: 'apoyar', titulo: 'Poné las hojas en el molde', boton: 'Poner las hojas' },
      { gesto: 'apoyar', titulo: 'Sumá las flores y el anís', boton: 'Sumar las flores' },
      { gesto: 'volcar', titulo: 'Volcá la resina', boton: 'Volcar la resina', herramienta: 'jarra', color: '#c9a56c', modo: 'extiende' },
      { gesto: 'desmoldar', titulo: 'Desmoldala', boton: 'Desmoldar' },
    ],
  },
  {
    id: 'textil',
    obra: 'Individual de jean',
    pasos: [
      { gesto: 'apoyar', titulo: 'Extendé el jean sobre la mesa', boton: 'Extender el jean' },
      { gesto: 'pintar', titulo: 'Pintá las flores, como si fueran un bordado', boton: 'Pintar las flores', herramienta: 'pincel', color: '#e58a4e' },
      { gesto: 'pintar', titulo: 'Secalas con la pistola de calor', boton: 'Secar la pintura', herramienta: 'calor' },
    ],
  },
  {
    id: 'abstracta',
    obra: 'Disco con relieve',
    pasos: [
      { gesto: 'apoyar', titulo: 'Poné la base de madera', boton: 'Poner la base' },
      { gesto: 'pintar', titulo: 'Cargá la pasta de relieve', boton: 'Cargar la pasta', herramienta: 'espatula', color: '#f1ede8' },
      { gesto: 'pintar', titulo: 'Cubrila de turquesa', boton: 'Cubrir de turquesa', herramienta: 'pincel', color: '#21b8cb' },
      { gesto: 'pintar', titulo: 'Frotale el color cobre', boton: 'Frotar el cobre', herramienta: 'esponja', color: '#b06f2c' },
    ],
  },
  {
    id: 'decorativa',
    obra: 'Hortensias sobre papel de libro',
    pasos: [
      { gesto: 'papeles', titulo: 'Pegá las hojas de libro', boton: 'Pegar los papeles' },
      { gesto: 'pintar', titulo: 'Pintá las hortensias', boton: 'Pintar las hortensias', herramienta: 'pincel', color: '#6d5fa8' },
      { gesto: 'apoyar', titulo: 'Sumá la jaulita y la llave', boton: 'Sumar la jaulita' },
    ],
  },
  {
    id: 'mixmedia',
    obra: 'Frasco con flores',
    pasos: [
      { gesto: 'pintar', titulo: 'Esponjeá el frasco de turquesa', boton: 'Esponjear el frasco', herramienta: 'esponja', color: '#6fb3ad' },
      { gesto: 'apoyar', titulo: 'Pegá las flores de papel', boton: 'Pegar las flores' },
      { gesto: 'apoyar', titulo: 'Atá la puntilla', boton: 'Atar la puntilla' },
      { gesto: 'apoyar', titulo: 'Y armá el ramo', boton: 'Armar el ramo' },
    ],
  },
  {
    id: 'sustentable',
    obra: 'Cajón reciclado',
    pasos: [
      { gesto: 'pintar', titulo: 'Pintá la madera de blanco gastado', boton: 'Pintar la madera', herramienta: 'pincel', color: '#e9e4dc' },
      { gesto: 'shablon', titulo: 'Estampá las letras con el shablón', boton: 'Estampar las letras' },
      { gesto: 'apoyar', titulo: 'Pegale la flor de arpillera', boton: 'Pegar la flor' },
      { gesto: 'apoyar', titulo: 'Guardá los frascos', boton: 'Guardar los frascos' },
    ],
  },
]
