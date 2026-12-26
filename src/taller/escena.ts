/*
 * La mesa de trabajo de un mini taller. Va de una etapa a la siguiente según el gesto de cada paso:
 * revela la etapa nueva por donde pasa la herramienta, deja caer una pieza, llena un molde...
 */
import type { Paso, Proyecto } from './proyectos'
import datos from './etapas/piezas.json'

export const ANCHO = 800
export const ALTO = 1000
const CELDA = 20
const COLS = ANCHO / CELDA
const FILAS = ALTO / CELDA

const URLS = import.meta.glob<string>('./etapas/*.webp', { eager: true, import: 'default', query: '?url' })
const PIEZAS = datos as unknown as Record<string, { en: [number, number]; partes: [number, number, number, number][] }>

type Punto = { x: number; y: number }
type Pieza = { img: HTMLImageElement; x: number; y: number; w: number; h: number; partes: [number, number, number, number][] }

const lienzo = (w = ANCHO, h = ALTO) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
const entre = (a: number, b: number, t: number) => a + (b - a) * t
const tope = (t: number) => Math.min(1, Math.max(0, t))
/** Caída con un rebote corto al apoyar. */
const caer = (t: number) => (t < 0.62 ? (t / 0.62) ** 2 : 1 - Math.sin(((t - 0.62) / 0.38) * Math.PI) * 0.035)

async function cargar(nombre: string) {
  const i = new Image()
  i.src = URLS[`./etapas/${nombre}.webp`]
  await i.decode()
  return i
}

/** Huella de la herramienta: borde irregular de cerdas, no un círculo. */
function huella(r: number, aspera: boolean) {
  const c = lienzo(r * 2, r * 2)
  const x = c.getContext('2d')!
  for (let i = 0; i < (aspera ? 220 : 110); i++) {
    const y = (Math.random() * 2 - 1) * 0.94
    const l = Math.sqrt(1 - y * y) * r * (0.72 + Math.random() * 0.3)
    x.globalAlpha = 0.5 + Math.random() * 0.5
    if (aspera) {
      const px = (Math.random() * 2 - 1) * l
      x.beginPath()
      x.arc(r + px, r + y * r * 0.96, r * (0.05 + Math.random() * 0.12), 0, 7)
      x.fill()
    } else if (Math.abs(y) < 0.6 || Math.random() < 0.45) x.fillRect(r - l, r + y * r, l * (1.2 + Math.random() * 0.8), r * 0.022 + Math.random() * r * 0.03)
  }
  return c
}

/** Lugar para la sombra alrededor de una pieza. */
const BORDE = 190

export class Escena {
  paso = 0
  avance = 0
  /** Se avisa cuando termina cada paso. */
  alTerminarPaso: () => void = () => {}
  private x: CanvasRenderingContext2D
  private capa = lienzo()
  private cx = this.capa.getContext('2d')!
  private mascara = lienzo()
  private mx = this.mascara.getContext('2d')!
  private etapas: HTMLImageElement[] = []
  private piezas = new Map<number, Pieza>()
  private sombreadas = new Map<Pieza, HTMLCanvasElement>()
  private puntero: Punto | null = null
  private mano: Punto = { x: 400, y: 300 }
  private falta = new Uint8Array(COLS * FILAS)
  private total = 1
  private zona = { x: 0, y: 0, w: ANCHO, h: ALTO }
  private pincel = huella(140, false)
  private esponja = huella(135, true)
  private anim: { desde: number; dura: number; dibujo: (t: number) => void } | null = null
  private sucio = true
  private recorrido = 0
  /** Hasta cuándo no pinta: un respiro para que un paso no se encime con el siguiente. */
  private pausa = 0
  private encendida = 0
  private quieto = matchMedia('(prefers-reduced-motion: reduce)').matches

  private constructor(
    private destino: HTMLCanvasElement,
    private p: Proyecto,
  ) {
    destino.width = ANCHO
    destino.height = ALTO
    this.x = destino.getContext('2d')!
  }

  static async crear(destino: HTMLCanvasElement, p: Proyecto) {
    const e = new Escena(destino, p)
    // El último paso de la vela no cambia la foto: solo prende la llama.
    const n = p.pasos.filter((q) => q.gesto !== 'encender').length + 1
    ;[e.etapas] = await Promise.all([
      Promise.all(Array.from({ length: n }, (_, i) => cargar(`${p.id}-${i}`))),
      ...p.pasos.map(async (q, i) => {
        if (q.gesto !== 'apoyar') return
        const { en, partes } = PIEZAS[`${p.id}-p${i}`]
        const img = await cargar(`${p.id}-p${i}`)
        e.piezas.set(i, { img, x: en[0], y: en[1], w: img.width, h: img.height, partes })
      }),
    ])
    e.preparar()
    e.dibujar(0)
    return e
  }

  private get actual(): Paso | undefined {
    return this.p.pasos[this.paso]
  }
  get ocupada() {
    return this.anim !== null
  }

  /** Busca qué parte de la foto cambia en este paso. */
  private preparar() {
    this.mx.clearRect(0, 0, ANCHO, ALTO)
    this.avance = 0
    this.recorrido = 0
    this.sucio = true
    const b = this.etapas[this.paso + 1]
    if (!b) return
    const c = lienzo(COLS * 2, FILAS * 2)
    const x = c.getContext('2d', { willReadFrequently: true })!
    const leer = (i: HTMLImageElement) => {
      x.drawImage(i, 0, 0, c.width, c.height)
      return x.getImageData(0, 0, c.width, c.height).data
    }
    const [p, q] = [leer(this.etapas[this.paso]), leer(b)]
    this.falta.fill(0)
    for (let i = 0; i < c.width * c.height; i++) {
      const d = Math.abs(p[i * 4] - q[i * 4]) + Math.abs(p[i * 4 + 1] - q[i * 4 + 1]) + Math.abs(p[i * 4 + 2] - q[i * 4 + 2])
      if (d > 34) this.falta[((((i / c.width) | 0) / 2) | 0) * COLS + (((i % c.width) / 2) | 0)] = 1
    }
    let [x0, y0, x1, y1, n] = [COLS, FILAS, 0, 0, 0]
    this.falta.forEach((v, i) => {
      if (!v) return
      n++
      x0 = Math.min(x0, i % COLS)
      x1 = Math.max(x1, (i % COLS) + 1)
      y0 = Math.min(y0, (i / COLS) | 0)
      y1 = Math.max(y1, ((i / COLS) | 0) + 1)
    })
    this.total = Math.max(1, n)
    this.zona = { x: x0 * CELDA, y: y0 * CELDA, w: (x1 - x0) * CELDA, h: (y1 - y0) * CELDA }
  }

  mover(p: Punto | null) {
    const antes = this.puntero
    this.puntero = p
    this.sucio = true
    if (p && antes && this.actual?.gesto === 'pintar' && !this.anim && performance.now() > this.pausa) {
      this.pasar(antes, p)
      const z = this.zona
      const adentro = p.x > z.x - 60 && p.x < z.x + z.w + 60 && p.y > z.y - 60 && p.y < z.y + z.h + 60
      if (adentro) this.recorrido += Math.hypot(p.x - antes.x, p.y - antes.y)
      // Con una pasada alcanza: lo demás se completa solo desde donde quedó la mano.
      if (this.avance > 0.4 || this.recorrido > Math.min(520, Math.max(260, z.w * 0.8))) this.emparejar(p)
    }
  }

  /** Olvida dónde estaba la mano, para no unir dos trazos separados. */
  levantar() {
    this.puntero = null
    this.sucio = true
  }

  private pasar(a: Punto, b: Punto) {
    const d = Math.hypot(b.x - a.x, b.y - a.y)
    const sello = this.actual?.herramienta === 'esponja' || this.actual?.herramienta === 'calor' ? this.esponja : this.pincel
    const r = sello.width / 2
    const n = Math.max(1, Math.ceil(d / 30))
    const giro = Math.atan2(b.y - a.y, b.x - a.x)
    for (let i = 1; i <= n; i++) {
      const x = entre(a.x, b.x, i / n)
      const y = entre(a.y, b.y, i / n)
      this.mx.save()
      this.mx.translate(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 16)
      this.mx.rotate(sello === this.pincel ? giro : Math.random() * 6.3)
      const e = 0.86 + Math.random() * 0.26
      this.mx.scale(e, e)
      this.mx.drawImage(sello, -r, -r)
      this.mx.restore()
      for (let f = Math.max(0, ((y - r) / CELDA) | 0); f < Math.min(FILAS, (y + r) / CELDA); f++)
        for (let c = Math.max(0, ((x - r) / CELDA) | 0); c < Math.min(COLS, (x + r) / CELDA); c++)
          if (Math.hypot((c + 0.5) * CELDA - x, (f + 0.5) * CELDA - y) < r * 0.9) this.falta[f * COLS + c] = 0
    }
    let quedan = 0
    for (const v of this.falta) quedan += v
    this.avance = 1 - quedan / this.total
  }

  /** La pintura se extiende sola hasta cubrir lo que falta. */
  private emparejar(p: Punto) {
    this.animar(750, (t) => {
      const u = t * t * (3 - 2 * t)
      this.revelar(() => {
        this.cx.drawImage(this.mascara, 0, 0)
        this.cx.beginPath()
        for (let a = 0; a < 6.283; a += 0.04) {
          const k = 90 + u * 1200 * (1 + 0.1 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 11) + 0.03 * Math.sin(a * 37))
          this.cx.lineTo(p.x + Math.cos(a) * k, p.y + Math.sin(a) * k)
        }
        this.cx.fill()
      })
    })
  }

  private animar(dura: number, dibujo: (t: number) => void) {
    this.anim = { desde: performance.now(), dura: this.quieto ? 1 : dura, dibujo }
  }

  /** Hace el gesto del paso: un clic en la mesa, o el botón. */
  async accion(porMi = false) {
    const paso = this.actual
    if (!paso || this.anim) return
    const z = this.zona
    const centro = { x: z.x + z.w / 2, y: z.y + z.h / 2 }
    const sig = this.etapas[this.paso + 1]
    if (paso.gesto === 'pintar') {
      if (porMi) this.pintarSola()
    } else if (paso.gesto === 'apoyar') this.apoyar(sig)
    else if (paso.gesto === 'volcar') {
      const desde = paso.modo === 'sube' ? { x: centro.x, y: z.y - 60 } : (this.puntero ?? centro)
      this.animar(paso.modo === 'sube' ? 2100 : 2000, (t) => this.volcar(paso, desde, t))
    } else if (paso.gesto === 'shablon') this.animar(1700, (t) => this.shablon(t))
    else if (paso.gesto === 'papeles') this.papeles()
    else if (paso.gesto === 'desmoldar') this.animar(1300, (t) => this.desmoldar(t))
    else if (paso.gesto === 'encender') this.animar(500, (t) => (this.encendida = t))
  }

  private pintarSola() {
    const z = this.zona
    const filas = Math.max(2, Math.ceil(z.h / 190))
    let antes: Punto | null = null
    this.animar(1100, (t) => {
      const k = Math.min(t, 0.9999) * filas
      const f = k | 0
      const u = f % 2 ? 1 - (k - f) : k - f
      const p = { x: z.x + u * z.w, y: z.y + ((f + 0.5) * z.h) / filas }
      if (antes) {
        const m = this.anim
        this.pasar(antes, p)
        this.anim = m
      }
      antes = p
      this.mano = p
      this.revelar(() => this.cx.drawImage(this.mascara, 0, 0))
      if (t > 0.85) {
        this.x.globalAlpha = (t - 0.85) / 0.15
        this.x.drawImage(this.etapas[this.paso + 1], 0, 0)
        this.x.globalAlpha = 1
      }
    })
  }

  /** Por dónde se mece la herramienta mientras espera, para mostrar el gesto. */
  espera(ahora: number): Punto {
    const z = this.zona
    const x = z.x + z.w / 2
    if (this.actual?.gesto === 'volcar') return { x, y: Math.max(130, z.y - 40) + Math.sin(ahora / 420) * 9 }
    if (this.actual?.gesto === 'encender') return { x: this.p.mecha!.x + 60 + Math.sin(ahora / 420) * 14, y: this.p.mecha!.y + 50 }
    const s = this.quieto ? 0 : Math.sin(ahora / 520)
    return { x: x + s * Math.min(240, z.w * 0.36), y: z.y + z.h / 2 + Math.cos(ahora / 260) * 16 }
  }

  /** Dónde está la herramienta cuando el paso se hace solo. */
  get guia(): Punto | null {
    return this.anim && (this.actual?.gesto === 'pintar' || this.actual?.gesto === 'volcar') ? this.mano : null
  }

  private revelar(mascara: () => void) {
    const c = this.cx
    c.globalCompositeOperation = 'source-over'
    c.clearRect(0, 0, ANCHO, ALTO)
    mascara()
    c.globalCompositeOperation = 'source-in'
    c.drawImage(this.etapas[this.paso + 1], 0, 0)
    this.x.drawImage(this.capa, 0, 0)
  }

  private sombra(alto: number) {
    this.x.shadowColor = `rgba(22,24,29,${entre(0.42, 0.24, alto)})`
    this.x.shadowBlur = entre(10, 46, alto)
    this.x.shadowOffsetX = entre(3, 20, alto)
    this.x.shadowOffsetY = entre(5, 60, alto)
  }

  /** La pieza con su sombra ya dibujada: difuminarla en cada cuadro es lo que más le cuesta al celular. */
  private conSombra(p: Pieza, escala: number) {
    let c = this.sombreadas.get(p)
    if (!c) {
      c = document.createElement('canvas')
      c.width = p.w + BORDE * 2
      c.height = p.h + BORDE * 2
      const x = c.getContext('2d')!
      // Después se dibuja achicada, y la sombra tiene que quedar del mismo tamaño que las demás.
      x.shadowColor = 'rgba(22,24,29,.24)'
      x.shadowBlur = 46 / escala
      x.shadowOffsetX = 20 / escala
      x.shadowOffsetY = 60 / escala
      x.drawImage(p.img, BORDE, BORDE)
      this.sombreadas.set(p, c)
    }
    return c
  }

  /** Dónde se dibuja la pieza mientras se la tiene en la mano. */
  private enMano(p: Pieza) {
    const e = Math.min(1, 420 / Math.max(p.w, p.h))
    const m = this.puntero ?? { x: p.x + p.w / 2, y: Math.max(150, p.y + p.h / 2 - 190) }
    return { x: m.x, y: m.y, e: entre(e, 1, 0.35) }
  }

  private apoyar(sig: HTMLImageElement) {
    const p = this.piezas.get(this.paso)!
    const m = this.enMano(p)
    const n = p.partes.length
    const giros = p.partes.map(() => (Math.random() - 0.5) * (n > 1 ? 1.4 : 0.16))
    this.animar(560 + n * 70 + 220, (t) => {
      const ms = t * (560 + n * 70 + 220)
      p.partes.forEach(([a, b, w, h], i) => {
        const u = tope((ms - i * 70) / 560)
        const k = this.quieto ? 1 : caer(u)
        const lejos = 1 - Math.min(1, u / 0.62)
        const fx = p.x + a + w / 2
        const fy = p.y + b + h / 2
        const ix = m.x + (a + w / 2 - p.w / 2) * m.e
        const iy = m.y + (b + h / 2 - p.h / 2) * m.e
        this.x.save()
        this.x.translate(entre(ix, fx, Math.min(1, u / 0.62)), entre(iy, fy, k))
        this.x.rotate(giros[i] * lejos)
        const e = entre(m.e, 1, Math.min(1, k))
        this.x.scale(e, e)
        this.sombra(lejos)
        this.x.drawImage(p.img, a, b, w, h, -w / 2, -h / 2, w, h)
        this.x.restore()
      })
      const f = tope((ms - 560 - (n - 1) * 70) / 220)
      if (f > 0) {
        this.x.globalAlpha = f
        this.x.drawImage(sig, 0, 0)
        this.x.globalAlpha = 1
      }
    })
  }

  private volcar(paso: Paso, desde: Punto, t: number) {
    const z = this.zona
    // La jarra se para arriba del molde y el chorro sale de su pico.
    this.mano = { x: desde.x, y: paso.modo === 'sube' ? Math.max(80, z.y - 110) : Math.max(60, desde.y - 200) }
    const u = tope((t - 0.12) / 0.78)
    const lleno = u * u * (3 - 2 * u)
    const nivel = z.y + z.h - lleno * (z.h + 30)
    this.revelar(() => {
      const c = this.cx
      c.beginPath()
      if (paso.modo === 'sube') {
        c.moveTo(0, ALTO)
        for (let x = 0; x <= ANCHO; x += 16) {
          const d = Math.abs(x - desde.x) / 260
          c.lineTo(x, nivel + Math.sin(x * 0.03 + t * 30) * 5 * (1 - lleno) - Math.exp(-d * d) * 26 * (1 - lleno))
        }
        c.lineTo(ANCHO, ALTO)
      } else {
        const r = lleno * 1050
        for (let a = 0; a < 6.283; a += 0.08) {
          const k = r * (1 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7 + t * 5))
          c.lineTo(desde.x + Math.cos(a) * k, desde.y + Math.sin(a) * k)
        }
      }
      c.fill()
    })
    if (t < 0.86) {
      const fin = paso.modo === 'sube' ? Math.min(nivel + 14, z.y + z.h - 60) : desde.y
      const arriba = this.mano.y + 4
      const cabeza = entre(arriba, fin, tope(t / 0.12))
      const cola = t > 0.78 ? entre(arriba, fin, (t - 0.78) / 0.08) : arriba
      const x = this.x
      x.save()
      x.lineCap = 'round'
      for (const [w, tono] of [
        [20, paso.color!],
        [6, 'rgba(255,255,255,.35)'],
      ] as const) {
        x.strokeStyle = tono
        x.lineWidth = w
        x.beginPath()
        x.moveTo(desde.x - (w === 6 ? 4 : 0), cola)
        x.quadraticCurveTo(desde.x + Math.sin(t * 40) * 3, (cola + cabeza) / 2, desde.x - (w === 6 ? 4 : 0), cabeza)
        x.stroke()
      }
      x.restore()
    }
  }

  private acetato(x: number, y: number, giro: number, alto: number) {
    const z = this.zona
    const w = z.w + 70
    const h = z.h + 70
    const c = this.x
    c.save()
    c.translate(x, y)
    c.rotate(giro)
    c.scale(1 + alto * 0.12, 1 + alto * 0.12)
    this.sombra(alto)
    c.fillStyle = 'rgba(222,232,244,.5)'
    c.fillRect(-w / 2, -h / 2, w, h)
    c.shadowColor = 'transparent'
    c.strokeStyle = 'rgba(255,255,255,.85)'
    c.lineWidth = 3
    c.strokeRect(-w / 2, -h / 2, w, h)
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2)
    g.addColorStop(0.3, 'rgba(255,255,255,0)')
    g.addColorStop(0.42, 'rgba(255,255,255,.4)')
    g.addColorStop(0.5, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(-w / 2, -h / 2, w, h)
    c.restore()
  }

  private shablon(t: number) {
    const z = this.zona
    const cx = z.x + z.w / 2
    const cy = z.y + z.h / 2
    // La tinta entra de izquierda a derecha con el shablón apoyado; después se levanta.
    const u = tope((t - 0.2) / 0.5)
    this.revelar(() => {
      this.cx.beginPath()
      this.cx.moveTo(0, 0)
      const borde = z.x + u * (z.w + 40)
      for (let y = 0; y <= ALTO; y += 20) this.cx.lineTo(borde + Math.sin(y * 0.05) * 14 + ((y / 20) % 2) * 8, y)
      this.cx.lineTo(0, ALTO)
      if (u > 0) this.cx.fill()
    })
    const sube = tope((t - 0.75) / 0.25)
    const baja = 1 - tope(t / 0.16)
    this.x.globalAlpha = 1 - sube
    this.acetato(cx + sube * 90, cy - baja * 60 - sube * 260, baja * 0.05 + sube * 0.2, Math.max(baja, sube))
    this.x.globalAlpha = 1
  }

  private papeles() {
    const z = this.zona
    const hojas: { x: number; y: number; a: number; w: number; h: number }[] = []
    for (let y = z.y; y < z.y + z.h + 60; y += 105)
      for (let x = z.x; x < z.x + z.w + 60; x += 125)
        hojas.push({ x: x + Math.random() * 40, y: y + Math.random() * 40, a: (Math.random() - 0.5) * 0.8, w: 205, h: 170 })
    hojas.sort(() => Math.random() - 0.5)
    this.animar(2100, (t) => {
      const k = t * hojas.length * 1.12
      this.revelar(() => {
        hojas.forEach((q, i) => {
          const u = tope((k - i) / 2.2)
          if (!u) return
          const e = entre(1.5, 1, u)
          this.cx.save()
          this.cx.globalAlpha = tope(u * 2)
          this.cx.translate(q.x, q.y - (1 - u) * 60)
          this.cx.rotate(q.a + (1 - u) * 0.5)
          this.cx.fillRect((-q.w / 2) * e, (-q.h / 2) * e, q.w * e, q.h * e)
          this.cx.restore()
        })
      })
      if (t > 0.88) {
        this.x.globalAlpha = (t - 0.88) / 0.12
        this.x.drawImage(this.etapas[this.paso + 1], 0, 0)
        this.x.globalAlpha = 1
      }
    })
  }

  private desmoldar(t: number) {
    const sig = this.etapas[this.paso + 1]
    const z = this.zona
    const x = this.x
    const u = t * t * (3 - 2 * t)
    x.drawImage(sig, 0, 0)
    // El molde se va hacia abajo y la bandeja queda.
    x.save()
    x.beginPath()
    x.rect(z.x - 6, z.y + u * (z.h + 60), z.w + 12, ALTO)
    x.clip()
    x.drawImage(this.etapas[this.paso], 0, u * 46)
    x.restore()
    this.brillo(tope((t - 0.35) / 0.65))
  }

  /** Un reflejo que cruza la obra. */
  private brillo(t: number) {
    if (t <= 0 || t >= 1) return
    const c = this.cx
    c.globalCompositeOperation = 'source-over'
    const x = this.x
    x.save()
    x.globalCompositeOperation = 'soft-light'
    const p = entre(-400, 1500, t)
    const g = x.createLinearGradient(p - 190, p - 190, p + 40, p + 40)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.5, 'rgba(255,255,255,.95)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = g
    x.fillRect(0, 0, ANCHO, ALTO)
    x.restore()
  }

  private llama(ahora: number) {
    const m = this.p.mecha!
    const k = this.encendida
    const s = this.quieto ? 0 : ahora / 1000
    const v = Math.sin(s * 9) * 0.05 + Math.sin(s * 23) * 0.03
    const alto = 88 * k * (1 + v)
    const dx = Math.sin(s * 5) * 4
    const x = this.x
    x.save()
    x.globalCompositeOperation = 'screen'
    const r = 330 * k * (1 + v * 0.6)
    const g = x.createRadialGradient(m.x, m.y - 40, 4, m.x, m.y - 40, Math.max(5, r))
    g.addColorStop(0, 'rgba(255,190,96,.62)')
    g.addColorStop(0.25, 'rgba(255,150,60,.24)')
    g.addColorStop(1, 'rgba(255,130,40,0)')
    x.fillStyle = g
    x.fillRect(0, 0, ANCHO, ALTO)
    x.restore()
    const lengua = (a: number, h: number, tono: CanvasGradient | string) => {
      x.fillStyle = tono
      x.beginPath()
      x.moveTo(m.x, m.y + 3)
      x.bezierCurveTo(m.x - a, m.y - h * 0.12, m.x - a * 0.8, m.y - h * 0.5, m.x + dx, m.y - h)
      x.bezierCurveTo(m.x + a * 0.8, m.y - h * 0.5, m.x + a, m.y - h * 0.12, m.x, m.y + 3)
      x.fill()
    }
    const f = x.createLinearGradient(0, m.y, 0, m.y - alto)
    f.addColorStop(0, 'rgba(90,130,230,.75)')
    f.addColorStop(0.2, 'rgba(255,160,50,.9)')
    f.addColorStop(0.7, 'rgba(255,205,90,.95)')
    f.addColorStop(1, 'rgba(255,225,140,.55)')
    lengua(23, alto, f)
    lengua(11, alto * 0.62, 'rgba(255,250,225,.95)')
  }

  /** Un cuadro de la mesa. No hace nada si no cambió nada. */
  dibujar(ahora: number) {
    const paso = this.actual
    const flota = paso?.gesto === 'apoyar' || paso?.gesto === 'shablon'
    if (!this.sucio && !this.anim && !flota && !this.encendida) return
    this.sucio = false
    const x = this.x
    x.drawImage(this.etapas[Math.min(this.paso, this.etapas.length - 1)], 0, 0)
    if (this.anim) {
      const a = this.anim
      const t = tope((performance.now() - a.desde) / a.dura)
      a.dibujo(t)
      if (t >= 1) {
        this.anim = null
        this.paso++
        this.pausa = performance.now() + 450
        this.preparar()
        this.alTerminarPaso()
        if (this.encendida) this.llama(ahora)
        else x.drawImage(this.etapas[Math.min(this.paso, this.etapas.length - 1)], 0, 0)
        return
      }
    } else if (paso?.gesto === 'pintar') this.revelar(() => this.cx.drawImage(this.mascara, 0, 0))
    else if (paso?.gesto === 'apoyar') {
      const p = this.piezas.get(this.paso)!
      const m = this.enMano(p)
      const v = this.quieto || this.puntero ? 0 : Math.sin(ahora / 420) * 9
      // Una huella suave muestra dónde va.
      x.globalAlpha = this.quieto ? 0.2 : 0.17 + Math.sin(ahora / 420) * 0.07
      x.drawImage(p.img, p.x, p.y)
      x.globalAlpha = 1
      x.save()
      x.translate(m.x, m.y + v)
      x.scale(m.e, m.e)
      x.rotate(this.quieto ? 0 : Math.sin(ahora / 700) * 0.025)
      x.drawImage(this.conSombra(p, m.e), -p.w / 2 - BORDE, -p.h / 2 - BORDE)
      x.restore()
    } else if (paso?.gesto === 'shablon') {
      const z = this.zona
      const m = this.puntero ?? { x: z.x + z.w / 2, y: z.y + z.h / 2 - 70 + (this.quieto ? 0 : Math.sin(ahora / 420) * 9) }
      this.acetato(m.x, m.y, 0.05, 1)
    }
    if (this.encendida) this.llama(ahora)
  }

  copia() {
    const c = lienzo()
    c.getContext('2d')!.drawImage(this.destino, 0, 0)
    return c
  }
}
