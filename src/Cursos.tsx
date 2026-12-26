import { useState } from 'react'
import { useAyudante } from './asistente/Ayudante'
import { CURSOS, type Curso } from './contenido'
import { Foto } from './Foto'

function Miniaturas({ c, activa, ancho, elegir }: { c: Curso; activa: number; ancho: number; elegir: (i: number) => void }) {
  if (c.fotos.length < 2) return null
  return (
    <div className="miniaturas" role="group" aria-label={`Fotos de ${c.nombre}`}>
      {c.fotos.map((f, i) => (
        <button
          key={f.nombre}
          type="button"
          aria-pressed={i === activa}
          aria-label={`Foto ${i + 1}: ${f.alt}`}
          onClick={(e) => {
            e.stopPropagation()
            elegir(i)
          }}
        >
          <Foto nombre={f.nombre} alt="" ancho={ancho} />
        </button>
      ))}
    </div>
  )
}

/** Fotos apiladas: solo la elegida está a la vista. */
function Pila({ c, activa, ancho }: { c: Curso; activa: number; ancho: number }) {
  return c.fotos.map((f, i) => (
    <Foto
      key={f.nombre}
      nombre={f.nombre}
      alt={i === activa ? f.alt : ''}
      aria-hidden={i !== activa}
      className={i === activa ? 'a-la-vista' : undefined}
      style={f.centro ? { objectPosition: f.centro } : undefined}
      ancho={ancho}
    />
  ))
}

function Profesorado({ c, probar }: { c: Curso; probar: () => void }) {
  const [activa, elegir] = useState(0)
  const { abrir } = useAyudante()
  return (
    <article className="obra">
      <div className="lamina">
        <Pila c={c} activa={activa} ancho={760} />
      </div>
      <div className="ficha">
        <h4>{c.nombre}</h4>
        <p className="duracion">{c.duracion}</p>
        <p>{c.detalle}</p>
        <Miniaturas c={c} activa={activa} ancho={760} elegir={elegir} />
        <div className="pie">
        <button className="pastilla" type="button" onClick={() => abrir({ vista: 'mensaje', pedido: { curso: c.id } })}>
            Quiero este curso<span className="oculto">: {c.nombre}</span>
          </button>
          <button className="enlace" type="button" onClick={probar}>
            Probalo acá<span className="oculto">: {c.nombre}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

function Panel({ c, abierto, abrir, probar }: { c: Curso; abierto: boolean; abrir: () => void; probar: () => void }) {
  const [activa, elegir] = useState(0)
  const ayudante = useAyudante()
  return (
    <article
      className={abierto ? 'panel abierto' : 'panel'}
      onPointerEnter={(e) => e.pointerType === 'mouse' && abrir()}
      onClick={abrir}
    >
      <Pila c={c} activa={activa} ancho={640} />
      <h4>
        <button type="button" aria-expanded={abierto} onFocus={abrir}>
          {c.nombre}
        </button>
      </h4>
      {abierto && <Miniaturas c={c} activa={activa} ancho={640} elegir={elegir} />}
      <div className="dentro" inert={!abierto}>
        <p className="duracion">{c.duracion}</p>
        <p>{c.detalle}</p>
        <div className="pie">
          <button className="pastilla claro" type="button" onClick={() => ayudante.abrir({ vista: 'mensaje', pedido: { curso: c.id } })}>
            Quiero este curso<span className="oculto">: {c.nombre}</span>
          </button>
          <button className="enlace" type="button" onClick={probar}>
            Probalo acá<span className="oculto">: {c.nombre}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export function Cursos({ probar }: { probar: (id: string) => void }) {
  const [abierto, setAbierto] = useState('pinceladas')
  const { abrir } = useAyudante()
  return (
    <>
      <h2>¿Qué te gustaría <i>aprender</i>?</h2>
      <h3>Profesorados, para enseñar vos también</h3>
      <div className="profesorados">
        {CURSOS.filter((c) => c.nivel === 'profesorado').map((c) => (
          <Profesorado key={c.id} c={c} probar={() => probar(c.id)} />
        ))}
      </div>
      <h3>Tecnicaturas, para empezar desde cero</h3>
      <div className="abanico">
        {CURSOS.filter((c) => c.nivel === 'tecnicatura').map((c) => (
          <Panel key={c.id} c={c} abierto={abierto === c.id} abrir={() => setAbierto(c.id)} probar={() => probar(c.id)} />
        ))}
      </div>
      <div className="ayuda">
        <h4>¿No sabés por cuál empezar?</h4>
        <p>Son dos preguntas cortas y te recomiendo uno.</p>
        <button className="pastilla claro" type="button" onClick={() => abrir({ vista: 'chat', texto: 'Ayudame a elegir' })}>
          Ayudame a elegir
        </button>
      </div>
    </>
  )
}
