import React, { useMemo } from 'react'
import { GRUPOS, nf } from '../lib/nt.js'

export default function HomePage({ books, info }) {
  const ultimo = useMemo(() => readUltimo(), [])
  const ultimoLibro = ultimo ? books.find((b) => b.id === ultimo.bookId) : null

  return (
    <div className="contenedor">
      <section className="hero">
        <p className="hero-kicker">Texto griego koiné</p>
        <h1 className="hero-titulo">ΝΕΑ ΔΙΑΘΗΚΗ</h1>
        <p className="hero-sub">Nuevo Testamento — los 27 libros completos, listos para leer en cualquier pantalla.</p>
        <div className="hero-datos">
          <span className="dato"><strong>{nf(info.libros)}</strong> libros</span>
          <span className="dato"><strong>{nf(info.capitulos)}</strong> capítulos</span>
          <span className="dato"><strong>{nf(info.versiculos)}</strong> versículos</span>
        </div>
        {ultimoLibro && ultimo ? (
          <a className="continuar" href={`#/libro/${ultimoLibro.id}/${ultimo.chapter}`}>
            <span className="continuar-etiqueta">Continuar lectura</span>
            <span className="continuar-ref">
              {ultimoLibro.nombre} {ultimo.chapter}
            </span>
          </a>
        ) : (
          <a className="continuar" href="#/libro/mateo/1">
            <span className="continuar-etiqueta">Empezar a leer</span>
            <span className="continuar-ref">Mateo 1</span>
          </a>
        )}
      </section>

      {GRUPOS.map((grupo) => {
        const delGrupo = books.filter((b) => b.grupo === grupo)
        if (delGrupo.length === 0) return null
        return (
          <section className="grupo" key={grupo}>
            <h2 className="grupo-titulo">
              <span className="grupo-punto" aria-hidden="true" />
              {grupo}
            </h2>
            <div className="rejilla-libros">
              {delGrupo.map((b) => (
                <a className="tarjeta-libro" key={b.id} href={`#/libro/${b.id}`}>
                  <span className="tarjeta-abbr" aria-hidden="true">{b.abreviatura}</span>
                  <span className="tarjeta-nombre">{b.nombre}</span>
                  <span className="tarjeta-meta">{nf(b.capitulos.length)} cap.</span>
                </a>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function readUltimo() {
  try {
    const raw = window.localStorage.getItem('nt_ultimo')
    if (!raw) return null
    const v = JSON.parse(raw)
    if (v && v.bookId && Number.isFinite(v.chapter)) return v
  } catch (e) {
    /* ignorar */
  }
  return null
}
