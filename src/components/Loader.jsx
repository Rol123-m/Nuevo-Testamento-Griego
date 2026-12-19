import React from 'react'

export default function Loader() {
  return (
    <div className="estado">
      <div className="cargando">
        <div className="cargando-letras" aria-hidden="true">
          <span>α</span><span>β</span><span>γ</span><span>δ</span>
        </div>
        <p>Cargando el Nuevo Testamento…</p>
      </div>
    </div>
  )
}
