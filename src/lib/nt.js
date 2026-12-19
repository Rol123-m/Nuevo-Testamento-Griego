// Utilidades sobre el documento JSON del NT griego.

export const GRUPOS = [
  'Evangelios',
  'Historia',
  'Cartas de Pablo',
  'Cartas generales',
  'Profecía',
]

export function bookBySlug(books, id) {
  return books.find((b) => b.id === id) || null
}

export function chapterOf(book, n) {
  if (!book) return null
  return book.capitulos.find((c) => c.capitulo === n) || null
}

// Navegación continua: capítulo anterior y siguiente a través de todo el NT.
export function neighbors(books, bookId, chapter) {
  const flat = []
  for (const b of books) {
    for (const c of b.capitulos) {
      flat.push({ bookId: b.id, bookName: b.nombre, chapter: c.capitulo })
    }
  }
  const i = flat.findIndex((x) => x.bookId === bookId && x.chapter === chapter)
  return {
    index: i,
    total: flat.length,
    prev: i > 0 ? flat[i - 1] : null,
    next: i >= 0 && i < flat.length - 1 ? flat[i + 1] : null,
  }
}

export function chapterCount(book) {
  return book ? book.capitulos.length : 0
}

export function verseCount(book) {
  if (!book) return 0
  return book.capitulos.reduce((acc, c) => acc + c.versiculos.length, 0)
}

export function goTo(hash) {
  window.location.hash = hash
}

// Agrupación de miles determinista (no depende del locale del navegador):
// 7942 -> "7.942"
export function nf(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
