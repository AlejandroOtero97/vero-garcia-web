import { useEffect, useRef, useState } from 'react'
import { CURSOS, externo } from '../contenido'
import { Foto } from '../Foto'
import { CONSULTAS, enlace, MODALIDAD, MOMENTO, NIVEL, nombreCurso, PEDIDO_VACIO, redactar, type Pedido } from './pedido'

const PASOS = ['curso', 'modalidad', 'nivel', 'consultas', 'datos'] as const
type Paso = (typeof PASOS)[number] | 'listo'

const TITULOS: Record<Paso, string> = {
  curso: '¿Qué curso te interesa?',
  modalidad: '¿Dónde querés cursar?',
  nivel: '¿Ya hiciste algo parecido?',
  consultas: '¿Qué querés saber?',
  datos: '¿Cómo te llamás?',
  listo: 'Tu mensaje está listo',
}

type Props = { pedido: Pedido; cambiar: (p: Partial<Pedido>) => void; /** Pasa al chat, a las preguntas para elegir curso. */ elegir: () => void }

/** Arma el mensaje de WhatsApp de a una pregunta por pantalla. Lo que ya se sabe no se vuelve a preguntar. */
export function Formulario({ pedido, cambiar, elegir }: Props) {
  const [paso, setPaso] = useState<Paso>(() => PASOS.find((p) => (p === 'curso' || p === 'modalidad' || p === 'nivel' ? !pedido[p] : true))!)
  /** Vino a corregir una sola cosa desde el final. */
  const [corrige, setCorrige] = useState(false)
  const [sinNombre, setSinNombre] = useState(false)
  const [mandado, setMandado] = useState(false)
  const [copiado, setCopiado] = useState<'si' | 'no' | ''>('')
  const titulo = useRef<HTMLHeadingElement>(null)
  const cuerpo = useRef<HTMLDivElement>(null)
  const nombre = useRef<HTMLInputElement>(null)
  const n = PASOS.indexOf(paso as (typeof PASOS)[number])

  useEffect(() => {
    cuerpo.current?.scrollTo(0, 0)
    titulo.current?.focus({ preventScroll: true })
  }, [paso])

  const seguir = () => {
    setCopiado('')
    setPaso(corrige || paso === 'datos' ? 'listo' : PASOS[n + 1])
    setCorrige(false)
  }
  const elegido = (p: Partial<Pedido>) => {
    cambiar(p)
    // Se alcanza a ver qué se tocó antes de pasar a la siguiente.
    setTimeout(seguir, 220)
  }
  const corregir = (p: Paso) => {
    setCorrige(true)
    setMandado(false)
    setPaso(p)
  }
  const alternar = (c: string) => cambiar({ consultas: pedido.consultas.includes(c) ? pedido.consultas.filter((x) => x !== c) : [...pedido.consultas, c] })

  const lista = (opciones: Record<string, string>, clave: 'modalidad' | 'nivel') => (
    <div className="renglones">
      {Object.entries(opciones).map(([id, t]) => (
        <button key={id} type="button" aria-pressed={pedido[clave] === id} onClick={() => elegido({ [clave]: id })}>
          {t}
        </button>
      ))}
    </div>
  )

  return (
    <div className="formulario">
      <div className="cuerpo" ref={cuerpo}>
        {n >= 0 && (
          <p className="cuenta">
            Pregunta {n + 1} de {PASOS.length}
            <span aria-hidden="true">
              <i style={{ width: `${((n + 1) / PASOS.length) * 100}%` }} />
            </span>
          </p>
        )}
        <h2 ref={titulo} tabIndex={-1}>
          {TITULOS[paso]}
        </h2>

        {paso === 'curso' && (
          <>
            <div className="fotos">
              {CURSOS.map((c) => (
                <button key={c.id} type="button" aria-pressed={pedido.curso === c.id} onClick={() => elegido({ curso: c.id })}>
                  <Foto nombre={c.fotos[0].nombre} alt="" ancho={180} style={{ objectPosition: c.fotos[0].centro }} />
                  {c.nombre}
                </button>
              ))}
            </div>
            <div className="renglones">
              <button type="button" onClick={elegir}>
                No sé cuál. Ayudame a elegir
              </button>
              <button type="button" aria-pressed={pedido.curso === 'nose'} onClick={() => elegido({ curso: 'nose' })}>
                Prefiero que me aconseje Vero
              </button>
            </div>
          </>
        )}
        {paso === 'modalidad' && lista(MODALIDAD, 'modalidad')}
        {paso === 'nivel' && lista(NIVEL, 'nivel')}
        {paso === 'consultas' && (
          <>
            <p className="guia">Tocá todas las que quieras. Si no tenés ninguna, seguí de largo.</p>
            <div className="renglones tildes">
              <button type="button" aria-pressed={pedido.anotarse} onClick={() => cambiar({ anotarse: !pedido.anotarse })}>
                Ya quiero anotarme
              </button>
              {[...new Set([...CONSULTAS, ...pedido.consultas])].map((c) => (
                <button key={c} type="button" aria-pressed={pedido.consultas.includes(c)} onClick={() => alternar(c)}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </button>
              ))}
            </div>
            <label className="campo">
              ¿Otra cosa? Escribila acá
              <textarea rows={3} maxLength={400} value={pedido.duda} onChange={(e) => cambiar({ duda: e.target.value })} />
            </label>
          </>
        )}
        {paso === 'datos' && (
          <form
            id="datos"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              if (pedido.nombre.trim()) return seguir()
              setSinNombre(true)
              nombre.current?.focus()
            }}
          >
            <label className="campo">
              Tu nombre
              <input
                ref={nombre}
                value={pedido.nombre}
                maxLength={60}
                autoComplete="name"
                autoCapitalize="words"
                aria-invalid={sinNombre && !pedido.nombre.trim()}
                aria-describedby="falta-nombre"
                onChange={(e) => cambiar({ nombre: e.target.value })}
              />
            </label>
            <p className="error" id="falta-nombre" role="alert">
              {sinNombre && !pedido.nombre.trim() ? 'Escribí tu nombre, así Vero sabe con quién habla.' : ''}
            </p>
            <label className="campo">
              ¿De dónde sos? (si querés)
              <input value={pedido.lugar} maxLength={60} autoComplete="address-level2" autoCapitalize="words" placeholder="Barrio, ciudad o país" onChange={(e) => cambiar({ lugar: e.target.value })} />
            </label>
            {pedido.modalidad !== 'online' && (
              <fieldset>
                <legend>¿Cuándo podés? (si querés)</legend>
                <div className="opciones">
                  {Object.entries(MOMENTO).map(([id, t]) => (
                    <button key={id} type="button" aria-pressed={pedido.momento === id} onClick={() => cambiar({ momento: pedido.momento === id ? undefined : id })}>
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
          </form>
        )}
        {paso === 'listo' && (
          <>
            <p className="previa">{redactar(pedido).replace(/\*/g, '')}</p>
            {mandado && (
              <div className="falta" role="status">
                <b>Falta un paso: en WhatsApp, tocá el botón verde de enviar.</b>
                <p>¿No se abrió WhatsApp? Copiá el mensaje y mandáselo a Vero al 11 3176-6456.</p>
                <button
                  className="boton chico"
                  type="button"
                  onClick={() =>
                    Promise.resolve()
                      .then(() => navigator.clipboard.writeText(redactar(pedido)))
                      .then(
                        () => setCopiado('si'),
                        () => setCopiado('no'),
                      )
                  }
                >
                  {copiado === 'si' ? 'Copiado' : 'Copiar el mensaje'}
                </button>
                {copiado === 'no' && <p>No se pudo copiar solo. Dejá el dedo apretado sobre el mensaje de arriba y elegí "Copiar".</p>}
              </div>
            )}
            <div className="corregir">
              <p>¿Querés cambiar algo?</p>
              <div className="opciones">
                <button type="button" onClick={() => corregir('curso')}>
                  {nombreCurso(pedido.curso) ? 'El curso' : 'Elegir curso'}
                </button>
                <button type="button" onClick={() => corregir('modalidad')}>
                  Dónde
                </button>
                <button type="button" onClick={() => corregir('nivel')}>
                  Experiencia
                </button>
                <button type="button" onClick={() => corregir('consultas')}>
                  Las preguntas
                </button>
                <button type="button" onClick={() => corregir('datos')}>
                  Mis datos
                </button>
                {mandado && (
                  <button
                    type="button"
                    onClick={() => {
                      cambiar({ ...PEDIDO_VACIO, curso: undefined, modalidad: undefined, nivel: undefined, momento: undefined, nombre: pedido.nombre, lugar: pedido.lugar })
                      setMandado(false)
                      setPaso('curso')
                    }}
                  >
                    Hacer otra consulta
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="pasos">
        {(n > 0 || corrige) && (
          <button className="boton claro" type="button" onClick={() => (corrige ? (setCorrige(false), setPaso('listo')) : setPaso(PASOS[n - 1]))}>
            Volver
          </button>
        )}
        {paso === 'listo' ? (
          <a className="trazo" href={enlace(pedido)} {...externo} onClick={() => setMandado(true)}>
            {mandado ? 'Abrir WhatsApp otra vez' : 'Mandar por WhatsApp'}
          </a>
        ) : paso === 'datos' ? (
          <button className="trazo" form="datos">
            Ver mi mensaje
          </button>
        ) : paso === 'consultas' || pedido[paso] ? (
          <button className="trazo" type="button" onClick={seguir}>
            Seguir
          </button>
        ) : (
          <p className="guia">Tocá una opción para seguir.</p>
        )}
      </div>
    </div>
  )
}
