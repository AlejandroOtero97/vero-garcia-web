import { useEffect, useRef } from 'react'

/*
 * La pincelada que baja con la persona. Pasa por los puntos que cada sección declara en `data-trazo`
 * (y `data-trazo-cel` en celular), como fracciones de su ancho y su alto. Se pinta de a tramos sobre
 * lienzos que no se borran: lo pintado queda, así que en cada cuadro solo se dibuja lo nuevo.
 */
const PASO = 6
const TRAMO = 1000 // alto de cada lienzo
const TONOS = ['#8a9a55', '#5c6b2f', '#455222', '#6f7f3b', '#5c6b2f']

type Punto = { x: number; y: number; nx: number; ny: number; hasta: number }

function azar(semilla: number) {
  return () => (semilla = (semilla * 16807) % 2147483647) / 2147483647
}

/** Ruido suave: valores al azar cada `cada` puntos, unidos en línea recta. */
function ruido(n: number, cada: number, r: () => number) {
  const v = Array.from({ length: Math.ceil(n / cada) + 2 }, () => r() * 2 - 1)
  return (i: number) => {
    const k = Math.floor(i / cada)
    return v[k] + (v[k + 1] - v[k]) * (i / cada - k)
  }
}

function curva(p: [number, number][]) {
  const t = [p[0], ...p, p[p.length - 1]]
  const salida: [number, number][] = []
  for (let i = 1; i < t.length - 2; i++) {
    const [a, b, c, d] = [t[i - 1], t[i], t[i + 1], t[i + 2]]
    const n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / PASO))
    for (let k = 0; k < n; k++) {
      const s = k / n
      const en = (j: 0 | 1) =>
        0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s)
      salida.push([en(0), en(1)])
    }
  }
  return salida
}

function preparar(puntos: [number, number][], grosor: number) {
  const r = azar(7)
  const c = curva(puntos)
  let hasta = -Infinity
  const camino: Punto[] = c.map(([x, y], i) => {
    const [ax, ay] = c[Math.max(0, i - 1)]
    const [bx, by] = c[Math.min(c.length - 1, i + 1)]
    const l = Math.hypot(bx - ax, by - ay) || 1
    hasta = Math.max(hasta, y)
    return { x, y, nx: -(by - ay) / l, ny: (bx - ax) / l, hasta }
  })
  const n = camino.length
  const presion = ruido(n, 40, r)
  const apoyo = (i: number) => (1 + 0.15 * presion(i)) * Math.min(1, 0.3 + i / 30) * Math.min(1, 0.15 + (n - i) / 50)
  const cuantas = Math.round(grosor / 1.7)
  const cerdas = Array.from({ length: cuantas }, (_, k) => {
    const u = k / (cuantas - 1) - 0.5
    return { u, tiembla: ruido(n, 16, r), seco: ruido(n, 24, r), luz: (r() - 0.5) * 16 + 9 * Math.sin(u * 23) - 14 * u, ancho: 1.8 + r() * 2 }
  })
  const gotas = Array.from({ length: Math.floor(n / 45) }, () => {
    const i = Math.floor(r() * n)
    const lado = (r() < 0.5 ? -1 : 1) * grosor * (0.65 + r() * 0.8)
    return { i, x: camino[i].x + camino[i].nx * lado, y: camino[i].y + camino[i].ny * lado, radio: 1.5 + r() ** 3 * grosor * 0.1 }
  }).sort((a, b) => a.i - b.i)
  return { camino, cerdas, gotas, apoyo, grosor }
}

function color(i: number, n: number, luz: number) {
  const t = (i / n) * (TONOS.length - 1)
  const k = Math.min(TONOS.length - 2, Math.floor(t))
  const canal = (c: number) => {
    const a = parseInt(TONOS[k].slice(1 + c * 2, 3 + c * 2), 16)
    const b = parseInt(TONOS[k + 1].slice(1 + c * 2, 3 + c * 2), 16)
    return Math.round(Math.max(0, Math.min(255, a + (b - a) * (t - k) + luz)))
  }
  return `rgb(${canal(0)} ${canal(1)} ${canal(2)})`
}

export function Trazo() {
  const capa = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = capa.current!
    const main = el.parentElement!
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
    let pintura: ReturnType<typeof preparar> | undefined
    let lienzos: (CanvasRenderingContext2D | undefined)[] = []
    let pintado = 0
    let cuadro = 0
    let firma = ''
    let ancho = 0
    let alto = 0

    const lienzo = (k: number) => {
      if (lienzos[k]) return lienzos[k]!
      const c = document.createElement('canvas')
      const h = Math.min(TRAMO, alto - k * TRAMO)
      const d = Math.min(devicePixelRatio || 1, 1.5)
      c.width = Math.round(ancho * d)
      c.height = Math.round(h * d)
      c.style.cssText = `top:${k * TRAMO}px;height:${h}px`
      el.append(c)
      const x = c.getContext('2d')!
      x.setTransform(d, 0, 0, d, 0, -k * TRAMO * d)
      x.lineCap = 'round'
      x.lineJoin = 'round'
      return (lienzos[k] = x)
    }

    /** Pinta del punto `a` al `b`, de a tramos cortos para que el color vaya cambiando. */
    const pintar = (a: number, b: number) => {
      for (let i = a; i < b; i += 16) tramo(i, Math.min(b, i + 16))
    }
    const tramo = (a: number, b: number) => {
      const { camino, cerdas, gotas, apoyo, grosor } = pintura!
      const n = camino.length
      let arriba = Infinity
      let abajo = -Infinity
      for (let i = a; i <= b; i++) {
        arriba = Math.min(arriba, camino[i].y)
        abajo = Math.max(abajo, camino[i].y)
      }
      for (let k = Math.max(0, Math.floor((arriba - grosor * 2) / TRAMO)); k * TRAMO < Math.min(alto, abajo + grosor * 2); k++) {
        const x = lienzo(k)
        for (const c of cerdas) {
          x.strokeStyle = color(a, n, c.luz)
          x.lineWidth = c.ancho
          x.beginPath()
          let apoyada = false
          for (let i = a; i <= b; i++) {
            const p = camino[i]
            const lejos = c.u * grosor * apoyo(i) + c.tiembla(i) * 1.6
            // En los bordes la cerda se queda sin pintura de a ratos.
            if (c.seco(i) < -1.25 + Math.abs(c.u * 2) ** 3 * 0.9) apoyada = false
            else {
              const px = p.x + p.nx * lejos
              const py = p.y + p.ny * lejos
              if (apoyada) x.lineTo(px, py)
              else x.moveTo(px, py)
              apoyada = true
            }
          }
          x.stroke()
        }
        for (const g of gotas) {
          if (g.i < a || g.i >= b) continue
          x.fillStyle = color(g.i, n, 0)
          x.beginPath()
          x.arc(g.x, g.y, g.radio, 0, 7)
          x.fill()
        }
      }
    }

    /** Último punto al que la persona ya llegó. */
    const meta = () => {
      const { camino } = pintura!
      const hasta = innerHeight * 0.82 - main.getBoundingClientRect().top
      let a = 0
      let b = camino.length - 1
      while (a < b) {
        const m = (a + b + 1) >> 1
        if (camino[m].hasta <= hasta) a = m
        else b = m - 1
      }
      return a
    }

    const avanzar = () => {
      cuadro = 0
      if (!pintura) return
      const fin = meta()
      if (fin <= pintado) return
      const paso = quieto ? fin - pintado : Math.min(fin - pintado, Math.max(3, Math.ceil((fin - pintado) * 0.09)))
      pintar(pintado, pintado + paso)
      pintado += paso
      if (pintado < fin) cuadro = requestAnimationFrame(avanzar)
    }
    const pedir = () => {
      cuadro ||= requestAnimationFrame(avanzar)
    }

    const armar = () => {
      const chico = innerWidth <= 860
      const base = main.getBoundingClientRect()
      const puntos: [number, number][] = []
      main.querySelectorAll<HTMLElement>('[data-trazo]').forEach((s) => {
        const r = s.getBoundingClientRect()
        for (const par of ((chico && s.dataset.trazoCel) || s.dataset.trazo!).split(',')) {
          const [x, y] = par.trim().split(/\s+/).map(Number)
          puntos.push([Math.round(r.left - base.left + x * r.width), Math.round(r.top - base.top + y * r.height)])
        }
      })
      const nueva = `${main.clientWidth} ${main.clientHeight} ${puntos.join(' ')}`
      if (nueva === firma || puntos.length < 2) return
      firma = nueva
      ancho = main.clientWidth
      alto = main.clientHeight
      el.replaceChildren()
      lienzos = []
      const grosor = chico ? 24 : Math.min(72, Math.max(48, ancho * 0.05))
      // Lo que ya estaba pintado se repone de una.
      const antes = pintura ? pintado / pintura.camino.length : 0
      pintura = preparar(puntos, grosor)
      pintado = Math.min(meta(), Math.round(antes * pintura.camino.length))
      if (pintado) pintar(0, pintado)
      pedir()
    }

    let espera = 0
    const cambio = new ResizeObserver(() => {
      clearTimeout(espera)
      espera = window.setTimeout(armar, 120)
    })
    cambio.observe(main)
    addEventListener('scroll', pedir, { passive: true })
    return () => {
      cambio.disconnect()
      removeEventListener('scroll', pedir)
      clearTimeout(espera)
      cancelAnimationFrame(cuadro)
      el.replaceChildren()
    }
  }, [])

  return <div className="pincelada" ref={capa} aria-hidden="true" />
}
