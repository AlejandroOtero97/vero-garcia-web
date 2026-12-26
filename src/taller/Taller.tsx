import { useCallback, useEffect, useRef, useState } from 'react'
import '@fontsource/mr-dafoe/latin-400.css'
import './taller.css'
import { CURSOS, externo, whatsapp } from '../contenido'
import marco from '../img/marco-diploma.webp'
import flores from '../img/pintar-flores.webp'
import floresLapiz from '../img/lapiz-flores.webp'
import { Escena } from './escena'
import { guardarImagen, puedeGuardar } from './guardar'
import { Dibujo, GIRO } from './Herramientas'
import { ALTO, ANCHO, Motor } from './motor'
import { PROYECTOS } from './proyectos'

const MINIS = import.meta.glob<string>('./etapas/mini/*.webp', { eager: true, import: 'default', query: '?url' })
const LETRA_FIRMA = "'Mr Dafoe'"

type Etapa = 'cargando' | 'lista' | 'terminando' | 'terminada' | 'falla'
type Punto = { x: number; y: number }

export default function Taller({ cual, elegir }: { cual: string; elegir: (id: string) => void }) {
  const [vuelta, setVuelta] = useState(0)
  const [etapa, setEtapa] = useState<Etapa>('cargando')
  const [paso, setPaso] = useState(0)
  const [nombre, setNombre] = useState('')
  const [guardable, setGuardable] = useState(false)
  const [aviso, setAviso] = useState('')
  const tela = useRef<HTMLDivElement>(null)
  const herramienta = useRef<HTMLDivElement>(null)
  const recorrido = useRef(0)
  const motor = useRef<Motor | null>(null)
  const escena = useRef<Escena | null>(null)
  const ultimo = useRef<Punto | null>(null)
  const giro = useRef(0)
  const terminando = useRef(false)

  const n = Math.max(0, PROYECTOS.findIndex((p) => p.id === cual))
  const proyecto = PROYECTOS[n]
  const curso = CURSOS.find((c) => c.id === proyecto.id)!
  const actual = proyecto.pasos[paso]
  const lista = etapa === 'terminada'
  const util = etapa === 'lista' || etapa === 'terminando' ? actual?.herramienta : undefined

  const llevar = useCallback((p: Punto, base: number) => {
    const h = herramienta.current
    const caja = tela.current
    if (!h || !caja) return
    const dx = ultimo.current ? p.x - ultimo.current.x : 0
    giro.current += (Math.max(-26, Math.min(26, dx * 0.9)) - giro.current) * 0.18
    const k = caja.clientWidth / ANCHO
    h.style.transform = `translate(${p.x * k}px, ${p.y * k}px) rotate(${base + giro.current}deg)`
    if (motor.current) h.style.setProperty('--mojado', motor.current.colorEn(p.x, p.y))
  }, [])

  useEffect(() => {
    void puedeGuardar().then(setGuardable)
  }, [])

  // Una mesa nueva por cada curso elegido o cada vez que se empieza de nuevo.
  useEffect(() => {
    const caja = tela.current!
    const c = document.createElement('canvas')
    c.setAttribute('role', 'img')
    c.setAttribute('aria-label', `${proyecto.obra}, para armar paso a paso`)
    let viva = true
    let pedido = 0
    let visible = true
    let ciclo: (ahora: number) => void = () => {}
    const seguir = () => {
      cancelAnimationFrame(pedido)
      if (viva && visible) pedido = requestAnimationFrame(ciclo)
    }
    ultimo.current = null
    terminando.current = false
    setEtapa('cargando')
    setPaso(0)
    recorrido.current = 0
    setAviso('')
    const poner = (m: Motor | Escena) => {
      if (!viva) {
        if (m instanceof Motor) m.soltar()
        return
      }
      caja.querySelector('canvas')?.remove()
      caja.prepend(c)
      if (m instanceof Motor) motor.current = m
      else {
        escena.current = m
        m.alTerminarPaso = () => {
          ultimo.current = null
          setPaso(m.paso)
          if (m.paso >= proyecto.pasos.length) setEtapa('terminada')
        }
      }
      setEtapa('lista')
      let salteado = false
      ciclo = (ahora) => {
        // En reposo la pieza se mece despacio: con la mitad de los cuadros se ve igual y gasta la mitad de batería.
        salteado = !salteado && !ultimo.current && m instanceof Escena && !m.ocupada
        if (salteado) return seguir()
        m.dibujar(ahora)
        if (m instanceof Escena && m.guia) {
          const h = proyecto.pasos[m.paso].herramienta ?? 'pincel'
          llevar(m.guia, h === 'jarra' ? -16 : GIRO[h])
          ultimo.current = m.guia
        } else if (!ultimo.current) {
          const paseo = m instanceof Escena ? m.espera(ahora) : { x: 400 + Math.sin(ahora / 520) * 240, y: 470 + Math.cos(ahora / 260) * 18 }
          const h = proyecto.pasos[m instanceof Escena ? m.paso : 0]?.herramienta
          if (h && !terminando.current) llevar(paseo, GIRO[h])
        }
        seguir()
      }
      seguir()
    }
    const ojo = new IntersectionObserver(([e]) => {
      // Fuera de la vista no se dibuja nada.
      visible = e.isIntersecting
      seguir()
    })
    ojo.observe(caja)
    const mesa: Promise<Motor | Escena> = proyecto.oleo ? Motor.crear(c, flores, floresLapiz) : Escena.crear(c, proyecto)
    mesa.then(poner).catch(() => viva && setEtapa('falla'))
    return () => {
      viva = false
      cancelAnimationFrame(pedido)
      ojo.disconnect()
      motor.current?.soltar()
      motor.current = null
      escena.current = null
    }
  }, [proyecto, vuelta, llevar])

  const terminarOleo = useCallback(async () => {
    const m = motor.current
    if (!m) return
    terminando.current = true
    setEtapa('terminando')
    await m.terminar(
      () => motor.current === m,
      (p) => {
        llevar(p, GIRO.pincel)
        ultimo.current = p
      },
    )
    if (motor.current === m) setEtapa('terminada')
  }, [llevar])

  const hacer = () => {
    if (proyecto.oleo) void terminarOleo()
    else void escena.current?.accion(true)
  }

  const punto = (e: { clientX: number; clientY: number }) => {
    const r = tela.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * ANCHO, y: ((e.clientY - r.top) / r.height) * ALTO }
  }

  // Con el mouse alcanza con moverlo por encima; con el dedo hay que arrastrar.
  const alMover = (e: React.PointerEvent) => {
    if (etapa !== 'lista' || !actual) return
    const s = escena.current
    if (s?.ocupada) return
    for (const ev of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) {
      const p = punto(ev)
      if (motor.current && ultimo.current) {
        motor.current.trazo(ultimo.current, p)
        recorrido.current += Math.hypot(p.x - ultimo.current.x, p.y - ultimo.current.y)
      }
      s?.mover(p)
      if (actual.herramienta) llevar(p, GIRO[actual.herramienta])
      ultimo.current = p
    }
    // Una pasada de lado a lado, y el cuadro se termina solo.
    if (motor.current && recorrido.current > 700) void terminarOleo()
  }

  const alApoyar = (e: React.PointerEvent) => {
    if (etapa !== 'lista' || actual?.gesto !== 'pintar' || e.pointerType !== 'touch') return
    ultimo.current = punto(e)
    escena.current?.levantar()
    escena.current?.mover(ultimo.current)
  }

  // Un clic o un toque hace el paso, sea cual sea.
  const alTocar = (e: React.MouseEvent) => {
    if (etapa !== 'lista' || escena.current?.ocupada) return
    if (actual?.gesto === 'volcar') escena.current?.mover(punto(e))
    hacer()
  }

  const alSalir = () => {
    escena.current?.levantar()
    ultimo.current = null
  }

  const componer = async () => {
    const hoja = motor.current ? motor.current.conFirma(nombre.trim(), LETRA_FIRMA) : escena.current!.copia()
    const i = new Image()
    i.src = marco
    await Promise.all([i.decode(), document.fonts.load(`64px ${LETRA_FIRMA}`)])
    const c = document.createElement('canvas')
    c.width = 1200
    c.height = 1420
    const x = c.getContext('2d')!
    x.fillStyle = '#f3f1e4'
    x.fillRect(0, 0, 1200, 1420)
    x.drawImage(hoja, 200, 170, 800, 1000)
    x.shadowColor = 'rgba(30,40,10,.4)'
    x.shadowBlur = 40
    x.shadowOffsetY = 26
    x.drawImage(i, 200 - 0.1048 * 1010, 170 - 0.0839 * 1205, 1010, 1205)
    x.shadowColor = 'transparent'
    x.fillStyle = '#232a14'
    x.textAlign = 'center'
    x.font = "750 30px 'Archivo Variable', sans-serif"
    x.fillText(nombre.trim() ? `${proyecto.obra}, por ${nombre.trim()}` : proyecto.obra, 600, 1345)
    x.font = "450 22px 'Archivo Variable', sans-serif"
    x.fillStyle = '#55593f'
    x.fillText(`Curso de ${curso.nombre} con Vero García`, 600, 1380)
    return new Promise<Blob>((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal(new Error('sin imagen'))), 'image/jpeg', 0.9))
  }

  const guardar = async () => {
    setAviso('')
    try {
      await guardarImagen(await componer(), `${proyecto.id}-vero-garcia.jpg`)
      setAviso('Listo, se guardó la imagen.')
    } catch (e) {
      const codigo = (e as { code?: string }).code
      setAviso(codigo === 'declined' ? '' : 'No se pudo guardar en este dispositivo. Podés sacarle una captura de pantalla.')
    }
  }

  const quien = nombre.trim() ? `Hola Vero, soy ${nombre.trim()}. ` : 'Hola Vero. '
  const siguiente = PROYECTOS[(n + 1) % PROYECTOS.length]
  const cursoSiguiente = CURSOS.find((c) => c.id === siguiente.id)!

  return (
    <div className={`atelier ${etapa}`}>
      <div className="consigna">
        <h2>Probá una clase ahora mismo</h2>
        <div className="modelos" role="group" aria-label="Elegí un curso para probar">
          {PROYECTOS.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === cual} onClick={() => (p.id === cual ? setVuelta(vuelta + 1) : elegir(p.id))}>
              <img src={MINIS[`./etapas/mini/${p.id}.webp`]} alt="" width="220" height="220" loading="lazy" decoding="async" />
              {CURSOS.find((c) => c.id === p.id)!.nombre.replace('Pintura ', '').replace(/^./, (l) => l.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      <div className="pared">
        <div
          className="tela"
          ref={tela}
          onPointerMove={alMover}
          onPointerDown={alApoyar}
          onPointerUp={(e) => e.pointerType === 'touch' && alSalir()}
          onPointerCancel={alSalir}
          onPointerLeave={alSalir}
          onClick={alTocar}
        >
          {lista && proyecto.oleo && nombre.trim() && <span className="firma">{nombre.trim()}</span>}
          <img className="marco-final" src={marco} alt="" />
          <div className="util" ref={herramienta} aria-hidden="true" style={{ '--mojado': actual?.color } as React.CSSProperties}>
            {util && <Dibujo cual={util} />}
          </div>
          {etapa === 'lista' && actual && (
            <p className="pista" key={paso} aria-hidden="true">
              <b>{actual.titulo}</b>
              <span className="con-mouse">{actual.gesto === 'pintar' ? 'Pasá el mouse por encima' : 'Hacé clic'}</span>
              <span className="con-dedo">{actual.gesto === 'pintar' ? 'Pasá el dedo de lado a lado' : 'Tocá la imagen'}</span>
            </p>
          )}
          {etapa === 'falla' && <p className="falla">No se pudo cargar la mesa. Probá recargando la página.</p>}
        </div>
        {lista && (
          <p className="cartel">
            {proyecto.obra}
            {nombre.trim() && `, por ${nombre.trim()}`}
          </p>
        )}
      </div>

      <div className="mesa-pasos">
        {lista ? (
          <>
            <h3>¡Te salió!</h3>
            <p>
              Esta es una obra de Vero. Cosas así aprendés a hacer en {curso.nombre}: {curso.duracion.toLowerCase()}.
            </p>
            <label className="firmar">
              Firmá tu obra
              <input id="firma" value={nombre} maxLength={22} autoComplete="given-name" onChange={(e) => setNombre(e.target.value)} />
            </label>
            <div className="acciones">
              <a
                className="pastilla"
                href={whatsapp(`${quien}Hice "${proyecto.obra}" en tu web y quiero aprender a hacerlo de verdad. ¿Cómo es el curso de ${curso.nombre}?`)}
                {...externo}
              >
                Quiero aprender a hacerlo
              </a>
              {guardable && (
                <button className="enlace" type="button" onClick={guardar}>
                  Guardar la imagen
                </button>
              )}
              <button className="enlace" type="button" onClick={() => elegir(siguiente.id)}>
                Probar {cursoSiguiente.nombre}
              </button>
            </div>
            <p className="aviso-guardar" role="status">
              {aviso}
            </p>
          </>
        ) : (
          <>
            <ol>
              {proyecto.pasos.map((p, i) => (
                <li key={p.titulo} className={i < paso ? 'hecho' : i === paso ? 'ahora' : undefined} aria-current={i === paso ? 'step' : undefined}>
                  <b>{i + 1}</b>
                  {p.titulo}
                </li>
              ))}
            </ol>
            <button className="pastilla" type="button" disabled={etapa !== 'lista'} onClick={hacer}>
              {actual?.boton ?? 'Un momento'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
