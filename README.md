# Catálogo de cursos · Pulso Training

Catálogo comercial de **CETEMIN Training** para asesores: muestra los cursos con su precio, preventa, horas y etiquetas, permite **buscar** cualquier curso y armar una **selección para el cliente** con botón de consulta por WhatsApp.

Es el módulo **Catálogo** de *Pulso Training*, la app web del Proyecto High Potential 2026, construido durante el Módulo 3 de Code 201 (EnterTechSchool).

🔗 **Sitio publicado:** [harley-p.github.io/catalogo-cursos](https://harley-p.github.io/catalogo-cursos/)

![Selección de cursos para el cliente](img/capturas/seleccion.png)

## Cómo usarlo

1. Abre el sitio: la selección arranca con 2 cursos destacados.
2. Escribe el nombre o el código de un curso (por ejemplo, `cierre` o `qa-qc`) y presiona **Buscar** o **Enter**.
3. Revisa sus datos (tipo de producto, ahorro en preventa, precio por hora) y pulsa **➕ Agregar a mi selección**.
4. Usa **Cargar más** para sumar el resto del catálogo, de 2 en 2, o **Quitar de la selección** en cualquier tarjeta.
5. Cada tarjeta tiene **Consultar por WhatsApp**, con el nombre del curso ya escrito en el mensaje.

> Para probarlo en tu computadora usa **Live Server** (VS Code): `fetch` no funciona abriendo el archivo con doble clic.

![Búsqueda de un curso con sus datos y el botón Agregar](img/capturas/busqueda.png)

## Estados de la interfaz

La app **siempre dice en qué estado está**:

| Estado | Cuándo | Qué se ve |
|---|---|---|
| ⏳ Cargando | Mientras llegan los datos | Spinner animado (`animate-spin`) |
| ✅ Encontrado | El curso existe | Su tarjeta con datos y botón **Agregar** |
| 🔍 No encontrado | El curso no existe (404 o sin coincidencia) | Aviso neutro en gris: *No se encontró "…"* |
| ❌ Error | Sin conexión o el servidor falla | Mensaje en rojo con botón **Reintentar** |

**No encontrado ≠ error:** "no hay nada" es un resultado vacío (la búsqueda funcionó); "algo falló" es un error. Cada uno tiene su propio aviso.

| 🔍 No encontrado | ❌ Error de conexión |
|---|---|
| ![Aviso neutro de curso no encontrado](img/capturas/no-encontrado.png) | ![Mensaje de error con botón Reintentar](img/capturas/error.png) |

## Tecnologías

- HTML semántico + **Tailwind CSS** (Play CDN)
- **JavaScript** moderno: template literals, destructuring, spread, `?.` y `??`
- `fetch`, **Promesas**, `Promise.all` y `async/await`
- `try / catch / finally`, `throw new Error()` y `response.ok` / `response.status`
- **JSON** como fuente de datos: una "API" propia en `api/cursos/`
- GitHub Pages

## Estructura

```
catalogo-cursos/
├── index.html            ← buscador, zonas de estado (#spinner, #mensaje) y rejilla (#resultado)
├── js/app.js             ← carga, búsqueda, adaptador, render y manejo de errores
├── api/cursos/
│   ├── lista.json        ← lista de cursos { count, results: [{ id, title, url }] }
│   └── <id>.json         ← detalle de cada curso (estructura anidada, como una API real)
├── img/                  ← fotos de los cursos, imagen de respaldo y capturas
└── README.md
```

Para **publicar un curso nuevo** se agrega su archivo en `api/cursos/` y una línea en `lista.json`; el código no cambia.

## Evolución en el Módulo 3

| Lab | Tema | Qué se agregó |
|---|---|---|
| **09** | JS moderno y render dinámico | Tarjetas generadas desde un array con `createElement` + template literals; filtro en vivo |
| **10** | fetch, Promesas y JSON | Los cursos vienen de archivos JSON; función adaptadora; `Promise.all`; spinner |
| **11** | async/await y búsqueda | Búsqueda en la "API", selección para el cliente, datos del curso, **Cargar más** |
| **12** | Errores y estados | `try/catch/finally`, 404 como resultado vacío, mensajes claros, **Reintentar** y este README |

## Decisiones técnicas

1. **Una función adaptadora.** La "API" entrega una estructura anidada (`title`, `media.cover.url`, `tags[].tag.name`); `adaptarCurso()` la traduce a la forma limpia de la app. Si la fuente cambia, solo se corrige el adaptador y `crearTarjeta()` sigue igual.
2. **`fetch` no falla con un 404.** La petición sí se completó, así que se revisa `response.status === 404` (devuelve `null`: resultado vacío) y `!response.ok` (lanza un error propio con `throw`).
3. **El spinner se oculta en `finally`.** Si se ocultara al final del `try`, un error o un `return` lo dejaría "pegado"; `finally` corre siempre.
4. **Paginación en un sitio estático.** En una API con servidor se pediría `?limit=2&offset=0`. GitHub Pages no tiene servidor que lea esos parámetros, así que el corte se hace con `.slice(offset, offset + LIMITE)` usando los mismos dos valores.
5. **Mensajes con `textContent`.** El texto de los errores y avisos incluye lo que escribió el usuario; `textContent` evita que se interprete como HTML.

## Créditos

- Fotos: [Unsplash](https://unsplash.com/)
- Íconos e imagen de respaldo: diseño propio
