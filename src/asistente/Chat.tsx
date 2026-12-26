import { useEffect, useRef, useState } from 'react'
import { CURSOS, externo, INSTAGRAM } from '../contenido'
import { Foto } from '../Foto'
import type { Charla, Mensaje, Opcion } from './charla'
import type { Accion } from './respuestas'
import { callar, decir, escuchar, hayMicrofono, useVoz } from './voz'

const PAUSA = 550
const conDedo = () => matchMedia('(pointer: coarse)').matches

const ACCIONES: Record<Exclude<Accion, 'guia'>, string> = {
  mensaje: 'Armar mi mensaje para Vero',
  mini: 'Probar un mini taller',
  instagram: 'Ver el Instagram',
  ingresar: 'Ir a Ingresar',
}

type Props = {
  charla: Charla
  preguntar: (texto: string) => void
  empezar: () => void
  cerrar: (luego?: () => void) => void
  /** Pasa al mensaje para Vero, con la pregunta que el chat no supo contestar. */
  alMensaje: (duda?: string) => void
}

export function Chat({ charla, preguntar, empezar, cerrar, alMensaje }: Props) {
  const { mensajes } = charla
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(mensajes.length > 1)
  const [aviso, setAviso] = useState('')
  const [leyendo, setLeyendo] = useState(-1)
  const [oyendo, setOyendo] = useState(false)
  const cortar = useRef<(() => void) | undefined>(undefined)
  const lista = useRef<HTMLDivElement>(null)
  const campo = useRef<HTMLTextAreaElement>(null)
  const seLee = useVoz()

  let ultima = mensajes.length - 1
  while (ultima > 0 && mensajes[ultima].de !== 'persona') ultima--

  // Un respiro antes de contestar, para que se note que llegó una respuesta nueva.
  useEffect(() => {
    if (mensajes.length < 2) return setPensando(false)
    setPensando(true)
    const t = setTimeout(() => setPensando(false), PAUSA)
    return () => clearTimeout(t)
  }, [mensajes.length])

  // La pregunta queda arriba y la respuesta se lee desde el principio.
  useEffect(() => {
    const l = lista.current!
    const pregunta = l.querySelector<HTMLElement>('.ultima')
    l.scrollTo({ top: pregunta ? pregunta.offsetTop - 14 : l.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [mensajes.length, pensando])

  useEffect(() => {
    if (!conDedo()) campo.current?.focus()
    return () => cortar.current?.()
  }, [])

  const mandar = (t: string) => {
    const limpio = t.trim()
    if (!limpio) {
      setAviso('Escribí tu pregunta acá abajo, o tocá una de las opciones.')
      campo.current?.focus()
      return
    }
    callar()
    setLeyendo(-1)
    setAviso('')
    setTexto('')
    preguntar(limpio)
    // En el celular se esconde el teclado, así la respuesta se ve entera.
    if (conDedo()) campo.current?.blur()
  }

  const hacer = (a: Accion) => {
    if (a === 'mensaje') alMensaje()
    else if (a === 'guia') mandar('Ayudame a elegir')
    else if (a === 'mini')
      cerrar(() => {
        const mesa = document.getElementById('pintar')
        if (mesa) mesa.scrollIntoView()
        else location.hash = 'pintar'
      })
    else if (a === 'ingresar') cerrar(() => (location.hash = 'ingresar'))
  }
  const tocar = (o: Opcion) => {
    if (o.accion === 'preguntar') alMensaje(charla.suelta)
    else if (o.accion) hacer(o.accion)
    else mandar(o.texto)
  }

  const dictar = () => {
    if (oyendo) return cortar.current?.()
    callar()
    setAviso('')
    setOyendo(true)
    cortar.current = escuchar(
      mandar,
      (permiso) => setAviso(permiso ? 'No tengo permiso para usar el micrófono. Podés usar el micrófono del teclado, o escribir.' : 'No te escuché bien. Probá de nuevo, o escribilo.'),
      () => setOyendo(false),
    )
  }

  const visibles = pensando ? mensajes.slice(0, ultima + 1) : mensajes
  return (
    <div className="chat">
      <div className="charla" ref={lista} role="log" aria-live="polite">
        {visibles.map((m, i) => (
          <Globito key={i} m={m} ultima={i === ultima && i > 0} viva={i >= ultima}>
            {m.de === 'ayudante' && !m.curso && i > 0 && m.tema && seLee(m.tema) && (
              <button
                className="oir"
                type="button"
                onClick={() => {
                  if (leyendo === i) return callar(), setLeyendo(-1)
                  setLeyendo(i)
                  decir(m.texto, m.tema, () => setLeyendo((l) => (l === i ? -1 : l)))
                }}
              >
                {leyendo === i ? 'Parar' : 'Escuchar'}
              </button>
            )}
            {m.accion && i > ultima &&
              (m.accion === 'instagram' ? (
                <a className="pastilla" href={INSTAGRAM} {...externo}>
                  {ACCIONES.instagram}
                </a>
              ) : (
                m.accion !== 'guia' && (
                  <button className="pastilla" type="button" onClick={() => hacer(m.accion!)}>
                    {ACCIONES[m.accion]}
                  </button>
                )
              ))}
            {m.opciones && (
              <div className="opciones" role="group" aria-label="Opciones">
                {m.opciones.map((o) => (
                  <button key={o.texto} type="button" className={o.accion ? 'fuerte' : undefined} onClick={() => tocar(o)}>
                    {o.texto}
                  </button>
                ))}
              </div>
            )}
          </Globito>
        ))}
        {pensando && (
          <p className="pensando">
            <span className="oculto">Buscando la respuesta</span>
            <i />
            <i />
            <i />
          </p>
        )}
        {!pensando && mensajes.length > 4 && (
          <button className="borrar" type="button" onClick={empezar}>
            Empezar de nuevo
          </button>
        )}
      </div>
      <form
        className="escribir"
        onSubmit={(e) => {
          e.preventDefault()
          mandar(texto)
        }}
      >
        <p className="aviso-chat" role="status">
          {oyendo ? 'Te escucho. Hablá con calma, con tus palabras.' : aviso}
        </p>
        <label className="oculto" htmlFor="escribir">
          Tu pregunta
        </label>
        <textarea
          id="escribir"
          ref={campo}
          rows={1}
          value={texto}
          maxLength={400}
          enterKeyHint="send"
          placeholder="Escribí tu pregunta"
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              mandar(texto)
            }
          }}
        />
        {hayMicrofono && (
          <button className="microfono" type="button" aria-pressed={oyendo} onClick={dictar}>
            {oyendo ? 'Parar' : 'Hablar'}
          </button>
        )}
        <button className="enviar">Enviar</button>
      </form>
    </div>
  )
}

function Globito({ m, ultima, viva, children }: { m: Mensaje; ultima: boolean; viva: boolean; children: React.ReactNode }) {
  const c = m.curso ? CURSOS.find((x) => x.id === m.curso) : undefined
  return (
    <div className={`turno ${m.de}${ultima ? ' ultima' : ''}${viva ? ' viva' : ''}`}>
      {c ? (
        <div className="globito con-foto">
          <Foto nombre={c.fotos[0].nombre} alt={c.fotos[0].alt} ancho={300} celu="130px" style={{ objectPosition: c.fotos[0].centro }} />
          <div>
            <b>{c.nombre}</b>
            <p>{m.texto}</p>
          </div>
        </div>
      ) : (
        <p className="globito">
          <span className="oculto">{m.de === 'persona' ? 'Vos: ' : 'Ayudante: '}</span>
          {m.texto}
        </p>
      )}
      {children}
    </div>
  )
}
