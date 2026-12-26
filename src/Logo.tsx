import aro from './img/aro.webp'

export function Logo() {
  return (
    <span className="logo" role="img" aria-label="Vero García, profesora de arte">
      <span className="sello" aria-hidden="true">
        <img src={aro} alt="" />
        <b>VG</b>
      </span>
      <span>
        Vero García<small>Profesora de arte</small>
      </span>
    </span>
  )
}
