import { memo } from 'react'

/*
 * Salpicado de pintura dibujado como vector: nítido a cualquier tamaño y sin mosaico.
 * Cada mancha sale de su propia semilla, así que ninguna se repite en la página.
 */

type Forma = 'estallido' | 'rafaga' | 'gotas'
export type Mancha = {
  forma: Forma
  /** Centro, en porcentaje de la sección. */
  x: number
  y: number
  /** Radio aproximado, en píxeles. */
  r: number
  tono: string
  semilla: number
  /** Dirección del sacudón, en grados. Solo para las ráfagas. */
  hacia?: number
}

function azar(semilla: number) {
  let s = semilla * 2654435761
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n = (v: number) => v.toFixed(1)

/** Gota ovalada, estirada en la dirección en la que voló. */
function gota(x: number, y: number, a: number, largo: number, ancho: number) {
  const g = n((a * 180) / Math.PI)
  const dx = Math.cos(a) * largo
  const dy = Math.sin(a) * largo
  return `M${n(x - dx)} ${n(y - dy)}A${n(largo)} ${n(ancho)} ${g} 1 1 ${n(x + dx)} ${n(y + dy)}A${n(largo)} ${n(ancho)} ${g} 1 1 ${n(x - dx)} ${n(y - dy)}Z`
}

/** Contorno cerrado y suave que pasa por los puntos medios. */
function contorno(p: [number, number][]) {
  const medio = (i: number) => {
    const a = p[i % p.length]
    const b = p[(i + 1) % p.length]
    return `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`
  }
  return `M${medio(p.length - 1)}${p.map((q, i) => `Q${n(q[0])} ${n(q[1])} ${medio(i)}`).join('')}Z`
}

function trazar({ forma, r, semilla, hacia = 0 }: Mancha) {
  const al = azar(semilla)
  const d: string[] = []
  if (forma === 'estallido') {
    const centro = r * 0.2
    const borde: [number, number][] = []
    const picos = 15 + Math.floor(al() * 7)
    for (let i = 0; i < picos; i++) {
      const a = ((i + al() * 0.5) / picos) * Math.PI * 2
      const base = centro * (0.8 + al() * 0.3)
      const punta = al() < 0.45 ? centro * (1.35 + al() * 1.5) : centro * (1 + al() * 0.25)
      const w = 0.055 + al() * 0.05
      borde.push([Math.cos(a - w * 2.4) * base, Math.sin(a - w * 2.4) * base])
      borde.push([Math.cos(a - w * 0.5) * punta, Math.sin(a - w * 0.5) * punta])
      borde.push([Math.cos(a + w * 0.5) * punta, Math.sin(a + w * 0.5) * punta])
      borde.push([Math.cos(a + w * 2.4) * base, Math.sin(a + w * 2.4) * base])
      if (punta > centro * 1.6) {
        const lejos = punta + r * (0.05 + al() * 0.16)
        const t = 2 + al() * r * 0.022
        d.push(gota(Math.cos(a) * lejos, Math.sin(a) * lejos, a, t * (1.2 + al()), t))
      }
    }
    d.push(contorno(borde))
    for (let i = 0; i < 46; i++) {
      const a = al() * Math.PI * 2
      const l = centro * 1.3 + r * Math.pow(al(), 1.7) * 0.95
      const t = 0.7 + Math.pow(al(), 4) * r * 0.045
      d.push(gota(Math.cos(a) * l, Math.sin(a) * l, a, t * (1 + al() * 1.1), t))
    }
  } else if (forma === 'rafaga') {
    const rumbo = (hacia * Math.PI) / 180
    for (let i = 0; i < 74; i++) {
      const l = Math.pow(al(), 0.8) * r * 2
      const a = rumbo + (al() + al() - 1) * 0.24
      const t = (0.8 + Math.pow(al(), 3.2) * r * 0.05) * (1.15 - l / (r * 3))
      d.push(gota(Math.cos(a) * l, Math.sin(a) * l, a, t * (1.3 + (l / r) * 1.2 * al()), t))
    }
  } else {
    for (let i = 0; i < 26; i++) {
      const a = al() * Math.PI * 2
      const l = Math.sqrt(al()) * r
      const t = 1 + Math.pow(al(), 3) * r * 0.07
      d.push(gota(Math.cos(a) * l, Math.sin(a) * l, al() * 3, t * (1 + al() * 0.25), t))
    }
  }
  return d.join('')
}

export const Salpicado = memo(function Salpicado({ manchas }: { manchas: Mancha[] }) {
  return (
    <svg className="salpicado" aria-hidden="true">
      {manchas.map((m) => (
        <svg key={m.semilla} x={`${m.x}%`} y={`${m.y}%`} overflow="visible">
          <path d={trazar(m)} fill={m.tono} />
        </svg>
      ))}
    </svg>
  )
})
