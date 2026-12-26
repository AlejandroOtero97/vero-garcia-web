/*
 * Motor de pintura. Cada pasada del pincel deja cerdas que toman el color del cuadro original
 * y siguen la dirección de sus formas. Las primeras pasadas son gruesas; al insistir en un
 * lugar, el trazo se afina y aparece el detalle.
 *
 * Se pinta en dos lienzos: el color y el relieve. Un shader los ilumina como óleo; donde no hay
 * WebGL se muestra el color solo.
 */

export const ANCHO = 800
export const ALTO = 1000
const CELDA = 20
const COLS = ANCHO / CELDA
const FILAS = ALTO / CELDA

type Punto = { x: number; y: number }

const lienzo = (w = ANCHO, h = ALTO) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

async function cargar(src: string) {
  const i = new Image()
  i.src = src
  await i.decode()
  return i
}

const VERTICE = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`
const FRAGMENTO = `precision mediump float;varying vec2 v;uniform sampler2D papel,color,relieve;uniform vec2 px,luz;
float h(vec2 q){vec4 r=texture2D(relieve,q);return r.r*r.a;}
void main(){vec4 c=texture2D(color,v);vec3 base=texture2D(papel,v).rgb;
vec2 g=vec2(h(v+vec2(px.x,0.))-h(v-vec2(px.x,0.)),h(v+vec2(0.,px.y))-h(v-vec2(0.,px.y)));
vec3 n=normalize(vec3(-g*1.5,1.));vec3 l=normalize(vec3(luz,.9));
float d=dot(n,l)/l.z;float s=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),42.);float s0=pow(normalize(l+vec3(0.,0.,1.)).z,42.);
vec3 pint=(c.a>0.?c.rgb/c.a:c.rgb)*mix(1.,d,.55)+(s-s0*.8)*.13;
gl_FragColor=vec4(mix(base,clamp(pint,0.,1.),c.a),1.);}`

export class Motor {
  readonly avance = { valor: 0 }
  private color = lienzo()
  private relieve = lienzo()
  private cc = this.color.getContext('2d')!
  private cr = this.relieve.getContext('2d')!
  private cobertura = new Float32Array(COLS * FILAS)
  /** Muestras del original, de la más borrosa a la más nítida. */
  private niveles: { d: Uint8ClampedArray; w: number; h: number }[] = []
  private angulos = new Float32Array(100 * 125)
  private fuerza = new Float32Array(100 * 125)
  private papel!: HTMLImageElement
  private gl: WebGLRenderingContext | null = null
  private texturas: WebGLTexture[] = []
  private uLuz: WebGLUniformLocation | null = null
  private sucio = true
  luz = { x: -0.5, y: -0.6 }

  private constructor(private destino: HTMLCanvasElement) {}

  static async crear(destino: HTMLCanvasElement, original: string, lapiz: string) {
    const m = new Motor(destino)
    const [o, p] = await Promise.all([cargar(original), cargar(lapiz)])
    m.papel = p
    m.leerOriginal(o)
    m.iniciarGL()
    m.dibujar()
    return m
  }

  private leerOriginal(o: HTMLImageElement) {
    for (const w of [40, 100, 200, 400]) {
      const h = (w * ALTO) / ANCHO
      const c = lienzo(w, h)
      const x = c.getContext('2d', { willReadFrequently: true })!
      x.imageSmoothingQuality = 'high'
      x.drawImage(o, 0, 0, w, h)
      this.niveles.push({ d: x.getImageData(0, 0, w, h).data, w, h })
    }
    // Dirección de las formas: tensor de estructura del original en chico, suavizado.
    const { d, w, h } = this.niveles[1]
    const gris = new Float32Array(w * h)
    for (let i = 0; i < gris.length; i++) gris[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11
    let xx = new Float32Array(w * h)
    let yy = new Float32Array(w * h)
    let xy = new Float32Array(w * h)
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x
        const gx = gris[i + 1] - gris[i - 1]
        const gy = gris[i + w] - gris[i - w]
        xx[i] = gx * gx
        yy[i] = gy * gy
        xy[i] = gx * gy
        this.fuerza[i] = Math.min(1, Math.hypot(gx, gy) / 50)
      }
    const suave = (a: Float32Array<ArrayBuffer>) => {
      for (let v = 0; v < 5; v++) {
        const b = a.slice()
        for (let y = 1; y < h - 1; y++)
          for (let x = 1; x < w - 1; x++) {
            const i = y * w + x
            a[i] = (b[i] * 2 + b[i - 1] + b[i + 1] + b[i - w] + b[i + w]) / 6
          }
      }
      return a
    }
    xx = suave(xx)
    yy = suave(yy)
    xy = suave(xy)
    for (let i = 0; i < xx.length; i++) this.angulos[i] = Math.atan2(2 * xy[i], xx[i] - yy[i]) / 2 + Math.PI / 2
  }

  private iniciarGL() {
    this.destino.width = ANCHO
    this.destino.height = ALTO
    const gl = this.destino.getContext('webgl', { preserveDrawingBuffer: true, alpha: false, antialias: false })
    if (!gl) return
    const prog = gl.createProgram()
    for (const [tipo, codigo] of [
      [gl.VERTEX_SHADER, VERTICE],
      [gl.FRAGMENT_SHADER, FRAGMENTO],
    ] as const) {
      const s = gl.createShader(tipo)!
      gl.shaderSource(s, codigo)
      gl.compileShader(s)
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    this.texturas = ['papel', 'color', 'relieve'].map((n, i) => {
      const t = gl.createTexture()
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.uniform1i(gl.getUniformLocation(prog, n), i)
      return t!
    })
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.papel)
    gl.uniform2f(gl.getUniformLocation(prog, 'px'), 1 / ANCHO, 1 / ALTO)
    this.uLuz = gl.getUniformLocation(prog, 'luz')
    this.gl = gl
  }

  /** Lleva a la pantalla lo pintado desde la última vez. */
  dibujar() {
    if (!this.sucio) return
    this.sucio = false
    const gl = this.gl
    if (gl) {
      ;[this.color, this.relieve].forEach((c, i) => {
        gl.activeTexture(gl.TEXTURE1 + i)
        gl.bindTexture(gl.TEXTURE_2D, this.texturas[i + 1])
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
      })
      gl.uniform2f(this.uLuz, this.luz.x, this.luz.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    } else {
      const x = this.destino.getContext('2d')!
      x.drawImage(this.papel, 0, 0, ANCHO, ALTO)
      x.drawImage(this.color, 0, 0)
    }
  }

  moverLuz(x: number, y: number) {
    this.luz.x = x
    this.luz.y = y
    this.sucio = true
  }

  private muestra(x: number, y: number, nivel: number): [number, number, number] {
    const { d, w, h } = this.niveles[nivel]
    const i = (Math.min(h - 1, Math.max(0, ((y / ALTO) * h) | 0)) * w + Math.min(w - 1, Math.max(0, ((x / ANCHO) * w) | 0))) * 4
    return [d[i], d[i + 1], d[i + 2]]
  }

  colorEn(x: number, y: number) {
    return `rgb(${this.muestra(x, y, 1).join()})`
  }

  /** Una pincelada: un manojo de cerdas que se curva siguiendo la forma. */
  private pincelada(x: number, y: number, largo: number, grosor: number, nivel: number, rumbo: number | null) {
    const campo = (px: number, py: number) =>
      this.angulos[Math.min(124, Math.max(0, (py / 8) | 0)) * 100 + Math.min(99, Math.max(0, (px / 8) | 0))]
    const a = rumbo ?? campo(x, y)
    const [r, g, b] = this.muestra(x, y, nivel)
    const cx = Math.cos(a)
    const cy = Math.sin(a)
    const x0 = x - (cx * largo) / 2
    const y0 = y - (cy * largo) / 2
    let a2 = rumbo ?? campo(x + (cx * largo) / 2, y + (cy * largo) / 2)
    if (Math.cos(a2 - a) < 0) a2 += Math.PI
    const x2 = x + (Math.cos(a2) * largo) / 2
    const y2 = y + (Math.sin(a2) * largo) / 2
    const cerdas = Math.max(3, Math.round(grosor / 2.3))
    const { cc, cr } = this
    cc.lineCap = cr.lineCap = 'round'
    const tono = (Math.random() - 0.5) * 14
    for (let i = 0; i < cerdas; i++) {
      const u = (i / (cerdas - 1) - 0.5) * grosor
      const k = tono + (Math.random() - 0.5) * 20
      const s = Math.random() * largo * 0.14
      const e = Math.random() * largo * 0.2
      const ox = -cy * u
      const oy = cx * u
      const w = (grosor / cerdas) * (1.25 + Math.random() * 0.7)
      const traza = (c: CanvasRenderingContext2D) => {
        c.lineWidth = w
        c.beginPath()
        c.moveTo(x0 + ox + cx * s, y0 + oy + cy * s)
        c.quadraticCurveTo(x + ox, y + oy, x2 + ox - Math.cos(a2) * e, y2 + oy - Math.sin(a2) * e)
        c.stroke()
      }
      cc.strokeStyle = `rgba(${(r + k) | 0},${(g + k) | 0},${(b + k) | 0},.93)`
      traza(cc)
      const z = (70 + Math.random() * 170) | 0
      cr.strokeStyle = `rgba(${z},${z},${z},.9)`
      traza(cr)
    }
    this.sucio = true
  }

  private sumar(x: number, y: number, cuanto: number) {
    const c = (x / CELDA) | 0
    const f = (y / CELDA) | 0
    if (c >= 0 && f >= 0 && c < COLS && f < FILAS) this.cobertura[f * COLS + c] += cuanto
  }
  private cubierto(x: number, y: number) {
    const c = Math.min(COLS - 1, Math.max(0, (x / CELDA) | 0))
    const f = Math.min(FILAS - 1, Math.max(0, (y / CELDA) | 0))
    return this.cobertura[f * COLS + c]
  }

  private toque(px: number, py: number, rumbo: number | null) {
    const c = this.cubierto(px, py)
    if (c < 1) this.pincelada(px, py, 92, 30, 0, rumbo)
    else if (c < 2) this.pincelada(px, py, 58, 17, 1, null)
    else if (c < 3.4) this.pincelada(px, py, 34, 9, 2, null)
    else this.pincelada(px, py, 20, 4.5, 3, null)
    const m = c < 1 ? 16 : 10
    for (const [dx, dy] of [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]]) this.sumar(px + dx, py + dy, c < 1 ? 0.5 : 0.22)
  }

  /** Pinta el tramo que recorrió la mano. */
  trazo(a: Punto, b: Punto, radio = 120) {
    const d = Math.hypot(b.x - a.x, b.y - a.y)
    const rumbo = d > 2 ? Math.atan2(b.y - a.y, b.x - a.x) : null
    const pasos = Math.min(26, Math.max(1, Math.ceil(d / 13)))
    for (let i = 0; i < pasos; i++) {
      const t = (i + Math.random()) / pasos
      const x = a.x + (b.x - a.x) * t
      const y = a.y + (b.y - a.y) * t
      for (let k = 0; k < 11; k++) {
        const an = Math.random() * 6.283
        const l = Math.sqrt(Math.random()) * radio
        this.toque(x + Math.cos(an) * l, y + Math.sin(an) * l, rumbo)
      }
    }
    this.medir()
  }

  private medir() {
    let n = 0
    for (const c of this.cobertura) n += Math.min(1, c / 1.4)
    this.avance.valor = n / this.cobertura.length
  }

  /** Completa lo que falta: primero los huecos, después el detalle fino en los bordes. */
  async terminar(sigue: () => boolean, alMover: (p: Punto) => void) {
    const cuadro = () => new Promise((ok) => requestAnimationFrame(ok))
    const huecos: Punto[] = []
    for (let f = 0; f < FILAS; f++)
      for (let c = 0; c < COLS; c++) {
        const falta = Math.ceil((1.9 - this.cobertura[f * COLS + c]) / 0.6)
        for (let k = 0; k < falta; k++) huecos.push({ x: (c + Math.random()) * CELDA, y: (f + Math.random()) * CELDA })
      }
    huecos.sort((a, b) => ((a.y / 170) | 0) - ((b.y / 170) | 0) || (((a.y / 170) | 0) % 2 ? b.x - a.x : a.x - b.x))
    const por = Math.max(12, Math.ceil(huecos.length / 55))
    for (let i = 0; i < huecos.length && sigue(); i += por) {
      for (const p of huecos.slice(i, i + por)) this.toque(p.x, p.y, null)
      alMover(huecos[i])
      this.medir()
      this.dibujar()
      await cuadro()
    }
    for (let t = 0; t < 42 && sigue(); t++) {
      for (let k = 0; k < 150; k++) {
        const x = Math.random() * ANCHO
        const y = Math.random() * ALTO
        const borde = this.fuerza[((y / 8) | 0) * 100 + ((x / 8) | 0)]
        if (borde > Math.random() * 0.5) this.pincelada(x, y, 15 + 10 * Math.random(), 3.6, 3, null)
        else if (t < 22) this.pincelada(x, y, 36, 9, 2, null)
      }
      this.dibujar()
      await cuadro()
    }
    this.avance.valor = 1
  }

  /** Firma abajo a la derecha, en pintura clara. */
  conFirma(nombre: string, familia: string) {
    const c = lienzo()
    const x = c.getContext('2d')!
    x.drawImage(this.destino, 0, 0)
    if (nombre) {
      x.font = `64px ${familia}`
      x.textAlign = 'right'
      x.fillStyle = '#fbf8f1'
      x.shadowColor = 'rgba(46,26,17,.55)'
      x.shadowBlur = 7
      x.fillText(nombre, ANCHO - 36, ALTO - 42, 460)
    }
    return c
  }

  soltar() {
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
