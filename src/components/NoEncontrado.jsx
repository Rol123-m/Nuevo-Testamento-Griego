import React from 'react'

export default function NoEncontrado() {
  return (
    <div className="estado">
      <div className="estado-caja">
        <h1>No encontrado</h1>
        <p>La página que buscas no existe.</p>
        <a className="btn btn-primario" href="#/">Volver al inicio</a>
      </div>
    </div>
  )
}
