import type { Herramienta } from './proyectos'

/** Todas apuntan al origen (0,0), que es donde tocan la mesa. El mango sale hacia abajo. */
const DIBUJOS: Record<Herramienta, React.ReactNode> = {
  pincel: (
    <>
      <path fill="url(#mango)" d="M-7 112c-3 40-3 60 1 110 2 40 3 74 6 106 3-32 4-66 6-106 4-50 4-70 1-110Z" />
      <path fill="url(#virola)" d="M-10 58h20l-2.500 56h-15Z" />
      <path fill="#3d2f27" d="M-10 59C-14 40-11 22 0 0c11 22 14 40 10 59Z" />
      <path className="punta" d="M-11.500 40C-11 26-7 13 0 0c7 13 11 26 11.500 40-4-3-6 3-9 0-3 4-5-2-8 1-2-2-4 1-6-1Z" />
    </>
  ),
  espatula: (
    <>
      <path fill="url(#mango)" d="M-10 190c-4 40-2 90 10 126 12-36 14-86 10-126Z" />
      <path fill="url(#virola)" d="M-5 120h10l3 74H-8Z" />
      <path fill="url(#virola)" d="M-34 0h68L6 128H-6Z" />
      <path className="punta" d="M-34 0h68l-9 40c-9 8-16-4-25 2-10 7-18-6-25-2Z" />
    </>
  ),
  esponja: (
    <>
      <path fill="#e3c178" d="M-52-22c12-14 88-16 104-2 12 12 10 58 0 70-14 12-90 12-104 0-10-14-10-56 0-68Z" />
      <path className="punta" d="M-52-22c12-14 88-16 104-2 6 7 8 22 7 36-16 10-26-6-42 2-22 12-34-6-52 2-10 4-18 0-23-4 0-14 1-28 6-34Z" />
      {[[-30, 32, 5], [-8, 24, 4], [16, 34, 6], [38, 26, 4], [-42, 20, 3], [2, 40, 3]].map(([x, y, r]) => (
        <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#b08f49" />
      ))}
    </>
  ),
  calor: (
    <>
      <path fill="#23262d" d="M-26 128c-6 40-10 92-2 118 12 8 42 8 54 0 6-36 2-84-4-118Z" />
      <path fill="url(#mango)" d="M-34 62c0-16 68-16 68 0v66c0 22-68 22-68 0Z" />
      <path fill="url(#virola)" d="M-15 14h30l6 42h-42Z" />
      <path fill="none" stroke="#fff" strokeWidth="3" opacity=".5" d="M-20 80h40M-20 92h40M-20 104h40" />
      <g className="aire">
        <path d="M-14 6c-8-14 6-20-2-36M0 6c-8-14 6-20-2-40M14 6c-8-14 6-20-2-36" />
      </g>
    </>
  ),
  jarra: (
    <g transform="translate(6 -10) rotate(-28)">
      <path fill="none" stroke="url(#virola)" strokeWidth="13" d="M108 26c50-6 52 84 2 84" />
      <path fill="url(#virola)" d="M0 0c22 6 92 4 110 0l-4 128c-10 12-80 12-90 0Z" />
      <path className="punta" d="M4 6c26 8 82 6 102 0l-1 22c-24 8-74 8-99-2Z" />
    </g>
  ),
  fosforo: (
    <>
      <path fill="#d9b27c" d="M-4 6h8l3 190H-7Z" />
      <ellipse cy="4" rx="9" ry="14" fill="#5a2320" />
      <path className="fuego" fill="#ffb648" d="M0 8c-20-12-12-34 2-58 10 22 20 44-2 58Z" />
      <path className="fuego" fill="#fff3cf" d="M0 6c-9-7-6-18 1-32 6 12 9 25-1 32Z" />
    </>
  ),
}

/** Inclinación de reposo de cada herramienta, en grados. */
export const GIRO: Record<Herramienta, number> = { pincel: 28, espatula: 24, esponja: -8, calor: 34, jarra: 0, fosforo: 30 }

export function Dibujo({ cual }: { cual: Herramienta }) {
  return (
    <svg key={cual} width="1" height="1" className={cual}>
      <defs>
        <linearGradient id="mango" x1="0" x2="1">
          <stop offset="0" stopColor="#1c2210" />
          <stop offset=".35" stopColor="#6f7f3b" />
          <stop offset="1" stopColor="#2b3514" />
        </linearGradient>
        <linearGradient id="virola" x1="0" x2="1">
          <stop offset="0" stopColor="#6c727c" />
          <stop offset=".3" stopColor="#f4f5f7" />
          <stop offset=".6" stopColor="#a7adb7" />
          <stop offset="1" stopColor="#5a606a" />
        </linearGradient>
      </defs>
      {DIBUJOS[cual]}
    </svg>
  )
}
