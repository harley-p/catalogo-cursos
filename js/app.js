// =========================================================
// Pulso Training · Catálogo de cursos
// Lab 11 (Code 201): async/await y búsqueda en la API
//
// La rejilla es "Mi selección para el cliente": el asesor parte de unos cursos
// destacados, BUSCA otros en la API y los AGREGA a su selección (como "capturar").
// La "API" son los archivos JSON de api/cursos/:
//   api/cursos/lista.json  → lista de cursos { count, results: [{ id, title, url }] }
//   api/cursos/<id>.json   → detalle de un curso
// =========================================================

// Estado de la app: los cursos de la selección (en la Pokédex: pokedex)
let catalogo = [];

// Cursos con los que arranca la selección (en la Pokédex: el array de nombres)
const destacados = ["train-the-trainer", "voladura"];


// Color por etiqueta (C09): un objeto que traduce etiqueta → clases de Tailwind
const coloresEtiqueta = {
  virtual: "bg-blue-100 text-blue-800",
  minería: "bg-amber-100 text-amber-800",
  seguridad: "bg-red-100 text-red-800",
  formación: "bg-violet-100 text-violet-800",
  ambiental: "bg-green-100 text-green-800",
  programa: "bg-slate-800 text-white"
};

// Imagen de respaldo propia (via.placeholder.com, la del lab, ya no funciona)
const IMAGEN_RESPALDO = "img/sin-imagen.svg";
const WHATSAPP = "51938381902";

const contenedor = document.getElementById("resultado");
const contador = document.getElementById("contador");



const buscador = document.getElementById("buscador");
const botonBuscar = document.getElementById("btn-buscar");
const botonCargarMas = document.getElementById("cargar-mas");
const resultadoBusqueda = document.getElementById("resultado-busqueda");

// Quita tildes para que "mineria" encuentre "minería"
const normalizar = texto => texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");


// ---------------------------------------------------------
// Crea el nodo <article> de UN curso (de C09, sin cambios)
// ---------------------------------------------------------
function crearTarjeta(curso) {
  // HU3a · Destructuring: saco las propiedades en una línea, sin repetir curso.
  const { nombre, imagen, alt, etiquetas, precio, preventa, horas } = curso;

  // HU3c · ?? da un respaldo si falta la imagen o el texto alternativo
  const img = imagen ?? IMAGEN_RESPALDO;
  const textoAlt = alt ?? `Imagen del curso ${nombre}`;

  // HU3c · ?. : si etiquetas no existe, no se rompe → ?? [] da un array vacío
  const listaEtiquetas = etiquetas ?? [];

  // HU3b · .map() + .join(""): cada etiqueta → un <span>, y luego un solo string
  const badges = listaEtiquetas
    .map(etiqueta => {
      const color = coloresEtiqueta[etiqueta] ?? "bg-slate-200 text-slate-700";   // Logro 1
      return `<span class="text-xs ${color} px-2 py-1 rounded-full">${etiqueta}</span>`;
    })
    .join("");

  // Logro 3 · Destructuring de ARRAY: la primera etiqueta es la modalidad
  const [modalidad] = listaEtiquetas;

  // Extra Catálogo · mensaje de WhatsApp ya armado (encodeURIComponent protege tildes y espacios)
  const mensaje = encodeURIComponent(`Hola, quiero información del curso ${nombre}`);

  // Patrón render: crear el nodo
  const articulo = document.createElement("article");
  articulo.className = "flex flex-col bg-white rounded-xl shadow overflow-hidden";
  articulo.innerHTML = `
    <img src="${img}" alt="${textoAlt}" class="w-full h-36 object-cover">
    <div class="flex flex-col flex-1 gap-2 p-4">
      <h2 class="font-bold text-slate-800 leading-tight">${nombre}</h2>
      <div class="flex flex-wrap gap-1">${badges}</div>
      <p class="text-sm text-slate-500">Modalidad: <span class="font-semibold">${modalidad ?? "por definir"}</span> · ${horas ?? "?"} horas</p>
      <p class="mt-auto text-2xl font-bold text-blue-950">S/ ${precio?.toLocaleString("es-PE") ?? "Consultar"}</p>
      <p class="text-sm text-green-700">Preventa: S/ ${preventa?.toLocaleString("es-PE") ?? "—"}</p>
      <a href="https://wa.me/${WHATSAPP}?text=${mensaje}" target="_blank" rel="noopener"
        class="mt-2 text-center text-sm font-semibold p-2 rounded-lg bg-blue-950 text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-amber-400">
        Consultar por WhatsApp
      </a>
    </div>
  `;

  // Si la ruta de la imagen existe pero el archivo no carga, también usa el respaldo
  articulo.querySelector("img").addEventListener("error", function () {
    this.src = IMAGEN_RESPALDO;
  }, { once: true });

  return articulo;
}



// ---------------------------------------------------------
// Patrón render (C09) + Logro 2: botón "Quitar" en cada tarjeta de la selección
// ---------------------------------------------------------
function render(lista) {
  contenedor.innerHTML = "";                       // 1. limpia lo anterior

  lista.forEach(curso => {
    const tarjeta = crearTarjeta(curso);           // 2. crea el nodo (crearTarjeta no cambia)

    // Logro 2 · el botón se agrega AL NODO, igual que "Agregar" en el resultado
    const botonQuitar = document.createElement("button");
    botonQuitar.type = "button";
    botonQuitar.textContent = "Quitar de la selección";
    botonQuitar.setAttribute("aria-label", `Quitar ${curso.nombre} de la selección`);
    botonQuitar.className = "m-4 mt-0 text-sm text-slate-500 underline hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 rounded";
    botonQuitar.addEventListener("click", () => quitar(curso));
    tarjeta.appendChild(botonQuitar);

    contenedor.appendChild(tarjeta);               // 3. lo inserta en el DOM
  });

  if (lista.length === 0) {
    contenedor.innerHTML = `<p class="col-span-full text-center text-slate-500">Tu selección está vacía. Busca un curso o pulsa "Cargar más".</p>`;
  }

  // textContent: texto plano
  contador.textContent = `${lista.length} ${lista.length === 1 ? "curso" : "cursos"} en tu selección`;
}


// ---------------------------------------------------------
// HU1 · La carga reescrita con async/await (antes: .then encadenado)
// ---------------------------------------------------------

// Pide UN curso a la API por su id y devuelve el JSON crudo
async function obtenerCurso(id) {
  const response = await fetch(`api/cursos/${id}.json`);   // await pausa hasta que llega la respuesta
  return response.json();                                   // devuelve otra promesa con los datos
}

// Función adaptadora (C10) + HU4: ahora también lee datos que antes no usábamos
function adaptarCurso(data) {
  const precio = data.pricing?.list_price;
  const preventa = data.pricing?.presale_price;
  const horas = data.schedule?.total_hours;
  return {
    id: data.id,
    nombre: data.title,
    imagen: data.media?.cover?.url ?? IMAGEN_RESPALDO,
    alt: data.media?.cover?.alt_text,
    etiquetas: data.tags?.map(t => t.tag.name) ?? [],
    precio,
    preventa,
    horas,
    // HU4 · "estadísticas" del curso: datos que la API ya traía o que se calculan de ellos
    stats: [
      { nombre: "Tipo de producto", valor: data.product_type ?? "—" },
      { nombre: "Moneda", valor: data.pricing?.currency ?? "—" },
      { nombre: "Ahorro en preventa", valor: `S/ ${precio - preventa} (${Math.round((precio - preventa) / precio * 100)} %)` },
      { nombre: "Precio por hora", valor: `S/ ${(precio / horas).toFixed(2)}` }
    ]
  };
}

// Carga los destacados en paralelo: el Promise.all de C10, ahora con await
async function cargarCatalogo() {
  mostrarCargando();
  const datos = await Promise.all(destacados.map(obtenerCurso));
  catalogo = datos.map(adaptarCurso);
  render(catalogo);
}


// ---------------------------------------------------------
// HU2 · Buscar en la API (antes: filtrar lo que ya estaba en la rejilla)
// ---------------------------------------------------------

// Busca por nombre o por código (Logro 1: "voladura" o "Eficiencia y seguridad…")
async function buscarCurso(texto) {
  // 1. Pide la lista de la API (como /pokemon de PokeAPI) y encuentra el id
  const response = await fetch("api/cursos/lista.json");
  const lista = await response.json();
  const encontrado = lista.results.find(item =>
    item.id === normalizar(texto) || normalizar(item.title).includes(normalizar(texto)));

  // 2. Pide el detalle de ese curso (como /pokemon/pikachu)
  // ⚠️ Si no existe, encontrado es undefined y esto falla "feo": se corrige en C12 con try/catch
  const data = await obtenerCurso(encontrado.id);
  return adaptarCurso(data);
}

// HU3 + HU4 · Muestra el curso encontrado con sus estadísticas y el botón "Agregar"
function mostrarResultado(curso) {
  const tarjeta = crearTarjeta(curso);             // la tarjeta de C09 (un nodo)

  // HU4 · estadísticas, solo en el resultado de búsqueda
  const stats = document.createElement("dl");
  stats.className = "mx-4 mb-2 text-sm space-y-1";
  stats.innerHTML = curso.stats.map(s => `
    <div class="flex justify-between gap-2 border-b border-slate-100 py-1">
      <dt class="text-slate-500">${s.nombre}</dt>
      <dd class="font-semibold text-slate-800">${s.valor}</dd>
    </div>`).join("");
  tarjeta.appendChild(stats);

  // HU3 · botón "Agregar a mi selección" (el "Capturar" de la Pokédex)
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = "➕ Agregar a mi selección";
  boton.className = "m-4 mt-2 bg-amber-400 font-semibold rounded-lg py-2 hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-blue-950";
  boton.addEventListener("click", () => agregar(curso));
  tarjeta.appendChild(boton);

  resultadoBusqueda.innerHTML = "";
  resultadoBusqueda.appendChild(tarjeta);
}

async function mostrarBusqueda(texto) {
  resultadoBusqueda.innerHTML = `<p class="text-center text-slate-500">Buscando…</p>`;
  const curso = await buscarCurso(texto);
  mostrarResultado(curso);
}

botonBuscar.addEventListener("click", function () {
  const texto = buscador.value.trim();
  if (texto !== "") mostrarBusqueda(texto);        // ignora la búsqueda vacía
});

// Buscar también con Enter
buscador.addEventListener("keydown", function (event) {
  if (event.key === "Enter") botonBuscar.click();
});


// ---------------------------------------------------------
// HU3 · Agregar a la selección: el estado crece (sin duplicar)
// ---------------------------------------------------------
function agregar(curso) {
  if (!catalogo.some(c => c.id === curso.id)) {
    catalogo.push(curso);
  }
  render(catalogo);
  resultadoBusqueda.innerHTML = "";
  buscador.value = "";
}

// Logro 2 · Quitar de la selección: filter crea un array sin ese curso
function quitar(curso) {
  catalogo = catalogo.filter(c => c.id !== curso.id);
  render(catalogo);
}


// ---------------------------------------------------------
// HU5 · "Cargar más": de LIMITE en LIMITE desde offset
// ---------------------------------------------------------
// En PokeAPI se escribe ?limit=12&offset=0 y el SERVIDOR corta la lista.
// GitHub Pages es un sitio estático (no hay servidor que lea esos parámetros),
// así que aquí el corte lo hace .slice(offset, offset + LIMITE) con los mismos dos números.
const LIMITE = 2;   // cuántos cursos por página
let offset = 0;     // desde qué curso empezamos

async function cargarMas() {
  const respuesta = await fetch("api/cursos/lista.json");
  const lista = await respuesta.json();            // { count, results: [{ id, title, url }] }

  const pagina = lista.results.slice(offset, offset + LIMITE);
  // cada ítem trae solo id + url → pide el detalle de cada uno en paralelo
  const datos = await Promise.all(pagina.map(item => fetch(item.url).then(r => r.json())));

  datos.map(adaptarCurso).forEach(function (curso) {
    if (!catalogo.some(c => c.id === curso.id)) {
      catalogo.push(curso);                        // sin duplicar
    }
  });

  offset += LIMITE;                                // la próxima vez, la siguiente página
  render(catalogo);

  // Extra: cuando ya no quedan cursos, el botón lo dice y se desactiva
  if (offset >= lista.count) {
    botonCargarMas.textContent = "No hay más cursos";
    botonCargarMas.disabled = true;
  }
}

botonCargarMas.addEventListener("click", cargarMas);


// ---------------------------------------------------------
// Spinner (C10)
// ---------------------------------------------------------
function mostrarCargando() {
  contenedor.innerHTML = `
    <div class="col-span-full flex flex-col items-center gap-3 py-10 text-slate-500" role="status">
      <div class="w-10 h-10 border-4 border-slate-300 border-t-blue-950 rounded-full animate-spin"></div>
      <p>Cargando cursos…</p>
    </div>`;
  contador.textContent = "";
}


cargarCatalogo();
