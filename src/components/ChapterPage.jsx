import React, { Fragment, useEffect, useMemo, useState } from 'react'
import { bookBySlug, chapterOf, neighbors } from '../lib/nt.js'
import NoEncontrado from './NoEncontrado.jsx'

export default function ChapterPage({ books, bookId, chapter, mode }) {
  const book = bookBySlug(books, bookId)
  const cap = chapterOf(book, chapter)
  const nav = useMemo(
    () => (book && cap ? neighbors(books, bookId, chapter) : { prev: null, next: null }),
    [books, bookId, chapter, book, cap]
  )

  // Guardar la última lectura
  useEffect(() => {
    if (book && cap) {
      try {
        window.localStorage.setItem('nt_ultimo', JSON.stringify({ bookId: book.id, chapter }))
      } catch (e) {
        /* ignorar */
      }
    }
  }, [book, cap, chapter])

  // Navegación con teclado: ← y → cambian de capítulo
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' && nav.prev) {
        window.location.hash = `#/libro/${nav.prev.bookId}/${nav.prev.chapter}`
      } else if (e.key === 'ArrowRight' && nav.next) {
        window.location.hash = `#/libro/${nav.next.bookId}/${nav.next.chapter}`
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nav])

  // Barra de progreso según el desplazamiento
  const [progreso, setProgreso] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setProgreso(max > 0 ? Math.min(1, el.scrollTop / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [bookId, chapter])

  if (!book || !cap) return <NoEncontrado />

  const prevHref = nav.prev ? `#/libro/${nav.prev.bookId}/${nav.prev.chapter}` : null
  const nextHref = nav.next ? `#/libro/${nav.next.bookId}/${nav.next.chapter}` : null
  const posicion = nav.index >= 0 ? `${nav.index + 1} / ${nav.total}` : ''

  return (
    <div className="lectura-pagina">
      <div className="progreso" aria-hidden="true">
        <div className="progreso-barra" style={{ width: `${Math.round(progreso * 100)}%` }} />
      </div>

      <div className="cap-barra">
        <a className="cap-volver" href={`#/libro/${book.id}`}>
          <span aria-hidden="true">←</span> {book.nombre}
        </a>
        <h1 className="cap-titulo">
          {book.nombre} <span className="cap-numero">{cap.capitulo}</span>
        </h1>
        <div className="cap-flechas">
          {prevHref ? (
            <a className="boton-icono" href={prevHref} aria-label="Capítulo anterior" title="Capítulo anterior (←)">‹</a>
          ) : (
            <span className="boton-icono deshabilitado" aria-hidden="true">‹</span>
          )}
          {nextHref ? (
            <a className="boton-icono" href={nextHref} aria-label="Capítulo siguiente" title="Capítulo siguiente (→)">›</a>
          ) : (
            <span className="boton-icono deshabilitado" aria-hidden="true">›</span>
          )}
        </div>
      </div>

      {mode === 'flujo' ? (
        <p className="lectura flujo">
          {cap.versiculos.map((v) => (
            <Fragment key={v.n}>
              <sup className="vn">{v.n}</sup>
              {v.texto ? <span className="vt">{v.texto} </span> : <span className="vt-vacio" aria-label="versículo sin texto en la fuente"> </span>}
            </Fragment>
          ))}
        </p>
      ) : (
        <div className="lectura lineas">
          {cap.versiculos.map((v) => (
            <div className="versolinea" key={v.n}>
              <span className="vn-chip">{v.n}</span>
              <span className="vt">{v.texto || '—'}</span>
            </div>
          ))}
        </div>
      )}

      <nav className="cap-pie">
        {prevHref ? (
          <a className="cap-pie-btn anterior" href={prevHref}>
            <span className="cap-pie-dir">← Anterior</span>
            <span className="cap-pie-ref">{nav.prev.bookName} {nav.prev.chapter}</span>
          </a>
        ) : (
          <span className="cap-pie-btn fantasma" />
        )}
        <span className="cap-posicion">{posicion}</span>
        {nextHref ? (
          <a className="cap-pie-btn siguiente" href={nextHref}>
            <span className="cap-pie-dir">Siguiente →</span>
            <span className="cap-pie-ref">{nav.next.bookName} {nav.next.chapter}</span>
          </a>
        ) : (
          <span className="cap-pie-btn fantasma" />
        )}
      </nav>
    </div>
  )
}
