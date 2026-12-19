import React from 'react'
import { bookBySlug, chapterCount, verseCount, nf } from '../lib/nt.js'
import NoEncontrado from './NoEncontrado.jsx'

export default function BookPage({ books, bookId }) {
  const book = bookBySlug(books, bookId)
  if (!book) return <NoEncontrado />

  return (
    <div className="contenedor">
      <nav className="migas">
        <a href="#/">Inicio</a>
        <span aria-hidden="true">/</span>
        <span>{book.nombre}</span>
      </nav>

      <header className="libro-cabecera">
        <span className="libro-abbr" aria-hidden="true">{book.abreviatura}</span>
        <div>
          <h1 className="libro-titulo">{book.nombre}</h1>
          <p className="libro-meta">
            {book.grupo} · {nf(chapterCount(book))} capítulos · {nf(verseCount(book))} versículos
          </p>
        </div>
        <a className="btn btn-primario libro-leer" href={`#/libro/${book.id}/1`}>
          Leer desde el capítulo 1
        </a>
      </header>

      <div className="rejilla-capitulos">
        {book.capitulos.map((c) => (
          <a
            className="casilla-capitulo"
            key={c.capitulo}
            href={`#/libro/${book.id}/${c.capitulo}`}
            aria-label={`${book.nombre} capítulo ${c.capitulo}`}
          >
            {c.capitulo}
          </a>
        ))}
      </div>
    </div>
  )
}
