import React, { useCallback, useEffect, useMemo, useState } from 'react'
import HomePage from './components/HomePage.jsx'
import BookPage from './components/BookPage.jsx'
import ChapterPage from './components/ChapterPage.jsx'
import Loader from './components/Loader.jsx'
import PwaControls from './components/PwaControls.jsx'
import { nf } from './lib/nt.js'

// ---------- Router por hash ----------
function parseHash() {
  const h = window.location.hash.replace(/^#/, '')
  const parts = decodeURIComponent(h).split('/').filter(Boolean)
  if (parts[0] === 'libro' && parts[1]) {
    const chapter = parts[2] ? parseInt(parts[2], 10) : null
    if (chapter && Number.isFinite(chapter) && chapter > 0) {
      return { view: 'chapter', bookId: parts[1], chapter }
    }
    return { view: 'book', bookId: parts[1] }
  }
  return { view: 'home' }
}

function useHashRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

// ---------- Preferencias persistentes ----------
function readPref(key, fallback) {
  try {
    const v = window.localStorage.getItem(key)
    if (v != null) return JSON.parse(v)
  } catch (e) {
    /* almacenamiento no disponible */
  }
  return fallback
}

function writePref(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    /* almacenamiento no disponible */
  }
}

const FONT_STEPS = [16, 18, 20, 22, 24, 27, 30]

function usePreference(key, fallback) {
  const [value, setValue] = useState(() => readPref(key, fallback))
  const update = useCallback(
    (next) => {
      setValue((prev) => {
        const v = typeof next === 'function' ? next(prev) : next
        writePref(key, v)
        return v
      })
    },
    [key]
  )
  return [value, update]
}

// ---------- Iconos ----------
function IconMoon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

function IconSun() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

// ---------- Aplicación ----------
export default function App() {
  const route = useHashRoute()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const [theme, setTheme] = usePreference('nt_tema', null)
  const [fontStep, setFontStep] = usePreference('nt_tamano', 2)
  const [mode, setMode] = usePreference('nt_modo', 'flujo')

  // Carga de los datos (solo frontend: JSON estático en /public/data)
  useEffect(() => {
    let alive = true
    fetch(`${import.meta.env.BASE_URL}data/nt.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((json) => {
        if (alive) setData(json)
      })
      .catch((e) => {
        if (alive) setError(e)
      })
    return () => {
      alive = false
    }
  }, [])

  // Tema: preferido del sistema si el usuario no eligió todavía
  useEffect(() => {
    let t = theme
    if (t !== 'claro' && t !== 'oscuro') {
      t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'
    }
    document.documentElement.dataset.tema = t
  }, [theme])

  // Tamaño del texto de lectura
  useEffect(() => {
    const idx = Math.min(Math.max(fontStep, 0), FONT_STEPS.length - 1)
    document.documentElement.style.setProperty('--fs-lectura', `${FONT_STEPS[idx]}px`)
  }, [fontStep])

  // Título del documento
  useEffect(() => {
    if (!data) return
    const { libros } = data
    if (route.view === 'chapter') {
      const b = libros.find((x) => x.id === route.bookId)
      document.title = b ? `${b.nombre} ${route.chapter} · NT Griego` : 'NT Griego'
    } else if (route.view === 'book') {
      const b = libros.find((x) => x.id === route.bookId)
      document.title = b ? `${b.nombre} · NT Griego` : 'NT Griego'
    } else {
      document.title = 'NT Griego · Nuevo Testamento'
    }
  }, [data, route])

  const books = useMemo(() => (data ? data.libros : []), [data])
  const info = data ? data.informacion : null

  if (error) {
    return (
      <div className="estado">
        <div className="estado-caja">
          <h1>No se pudo cargar el texto</h1>
          <p>Revisa que el archivo <code>data/nt.json</code> esté disponible junto a la aplicación y recarga la página.</p>
          <button className="btn btn-primario" onClick={() => window.location.reload()}>Reintentar</button>
        </div>
      </div>
    )
  }

  if (!data) {
    return <Loader />
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="marca" onClick={() => { window.location.hash = '#/' }} aria-label="Ir al inicio">
          <span className="marca-sello">Ν</span>
          <span className="marca-nombre">NT Griego</span>
        </button>
        <div className="topbar-acciones">
          {route.view === 'chapter' && (
            <div className="segmentado" role="group" aria-label="Modo de lectura">
              <button className={mode === 'flujo' ? 'activo' : ''} onClick={() => setMode('flujo')}>Fluido</button>
              <button className={mode === 'linea' ? 'activo' : ''} onClick={() => setMode('linea')}>Por verso</button>
            </div>
          )}
          <PwaControls />
          <div className="segmentado" role="group" aria-label="Tamaño del texto">
            <button onClick={() => setFontStep((f) => Math.max(0, f - 1))} aria-label="Reducir tamaño del texto">A−</button>
            <button onClick={() => setFontStep((f) => Math.min(FONT_STEPS.length - 1, f + 1))} aria-label="Aumentar tamaño del texto">A+</button>
          </div>
          <button
            className="boton-icono"
            onClick={() => setTheme((t) => (t === 'oscuro' ? 'claro' : 'oscuro'))}
            aria-label={theme === 'oscuro' ? 'Activar tema claro' : 'Activar tema oscuro'}
            title="Tema claro / oscuro"
          >
            {theme === 'oscuro' ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </header>

      <main>
        {route.view === 'home' && <HomePage books={books} info={info} />}
        {route.view === 'book' && <BookPage books={books} bookId={route.bookId} />}
        {route.view === 'chapter' && (
          <ChapterPage books={books} bookId={route.bookId} chapter={route.chapter} mode={mode} />
        )}
      </main>

      <footer className="pie">
        <p>
          Nuevo Testamento griego · {nf(info.libros)} libros · {nf(info.capitulos)} capítulos ·{' '}
          {nf(info.versiculos)} versículos
        </p>
        <p className="pie-nota">Texto conservado tal cual de la fuente; sin añadidos ni correcciones.</p>
      </footer>
    </div>
  )
}
