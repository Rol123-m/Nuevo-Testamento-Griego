# NT Griego — Nuevo Testamento en React

Lector web del **Nuevo Testamento griego (koiné)**: los 27 libros completos,
convertidos fielmente a JSON y presentados en una interfaz visual, clara y
responsiva (móvil, tablet y escritorio).

**Solo frontend.** No hay backend: la aplicación es una SPA de React + Vite que
carga un único archivo de datos estático (`public/data/nt.json`).

## Cómo ejecutarlo

```bash
npm install     # instalar dependencias (React, Vite)
npm run dev     # servidor de desarrollo → http://localhost:3000
```

Para generar la versión de producción (archivos estáticos):

```bash
npm run build   # genera /dist listo para subir a cualquier hosting estático
npm run preview # sirve /dist localmente
```

## Estructura

```
nt-griego/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── data/
│       └── nt.json          ← el NT griego completo convertido a JSON
└── src/
    ├── main.jsx
    ├── App.jsx              ← router por hash, tema, tamaño de texto, datos
    ├── styles.css
    ├── lib/
    │   └── nt.js            ← utilidades sobre el JSON
    └── components/
        ├── Loader.jsx
        ├── HomePage.jsx     ← portada: 27 libros agrupados por sección
        ├── BookPage.jsx     ← rejilla de capítulos de cada libro
        ├── ChapterPage.jsx  ← lectura del capítulo (2 modos, navegación)
        └── NoEncontrado.jsx
```

## Formato del JSON (`public/data/nt.json`)

```jsonc
{
  "informacion": { "titulo": "...", "libros": 27, "capitulos": 260, "versiculos": 7942 },
  "libros": [
    {
      "id": "mateo",
      "nombre": "Mateo",
      "abreviatura": "Mt",
      "grupo": "Evangelios",
      "archivo": "Matthew",
      "capitulos": [
        {
          "capitulo": 1,
          "versiculos": [
            { "n": 1, "texto": "Βίβλος γενέσεως Ἰησοῦ χριστοῦ..." }
          ]
        }
      ]
    }
  ]
}
```

## Fidelidad del texto

- El texto griego se conserva **tal cual** de los archivos fuente: ninguna
  palabra, acento, diacrítico o puntuación fue alterada. Verificado
  carácter por carácter (842.095 caracteres de texto idénticos).
- La única normalización es de espaciado: saltos de línea del archivo
  original, tabulaciones y espacios múltiples pasan a un solo espacio.
- Los versículos que **no existen** en la edición griega original se mantienen
  ausentes (p. ej. Mt 17:21, 18:11, 23:14; Mr 7:16, 9:44, 9:46, 11:26, 15:28;
  Lc 17:36, 23:17; Jn 5:4; Hch 8:37, 15:34, 24:7; Ro 16:24). No se inventaron.
- Total: 27 libros · 260 capítulos · 7.942 versículos.

## Funciones del lector

- Portada con los 27 libros agrupados (Evangelios, Historia, Cartas de Pablo,
  Cartas generales, Profecía).
- Rejilla de capítulos por libro con accesos rápidos.
- Dos modos de lectura: **Fluido** (párrafo continuo con números de verso en
  superíndice) y **Por verso** (un verso por línea).
- Tamaño de texto ajustable (A− / A+), tema claro/oscuro, todo persiste en
  `localStorage`.
- Navegación continua entre capítulos de toda la Biblia (botones y teclas
  ← / →), con memoria de la última lectura ("Continuar lectura").
- Barra de progreso de lectura y diseño adaptado a cualquier pantalla.
