// =========================================================
// Pulso Training · Catálogo de cursos
// Lab 10 (Code 201): los datos vienen de la web con fetch, Promesas y JSON
//
// En C09 los cursos vivían en un array local (cursosLocal).
// Ahora viven en archivos JSON publicados en el mismo sitio (api/cursos/*.json),
// como si fueran una API: el catálogo se actualiza editando esos archivos,
// sin tocar el código. crearTarjeta() y render() de C09 NO cambian.
// =========================================================

// Los cursos que publica el catálogo: cada id es un archivo api/cursos/<id>.json
const idsCursos = ["qa-qc", "voladura", "train-the-trainer", "cierre-minas"];

// Aquí guardamos la rejilla cargada (antes: cursosLocal + spread en catalogo)
let catalogo = [];


// Logro 1 · Color por etiqueta: un objeto que traduce etiqueta → clases de Tailwind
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


// ---------------------------------------------------------
// HU2 + HU3 · Crea el nodo <article> de UN curso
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
// HU2 · Patrón render: limpiar → recorrer → crear → agregar
// ---------------------------------------------------------
function render(lista) {
  contenedor.innerHTML = "";                       // 1. limpia lo anterior

  lista.forEach(curso => {
    const tarjeta = crearTarjeta(curso);           // 2. crea el nodo
    contenedor.appendChild(tarjeta);               // 3. lo inserta en el DOM
  });

  // Extra · estado vacío: si el filtro no encuentra nada, la página lo dice
  if (lista.length === 0) {
    contenedor.innerHTML = `<p class="col-span-full text-center text-slate-500">No hay cursos con ese nombre.</p>`;
  }

  // textContent: aquí va texto plano, sin etiquetas
  contador.textContent = `${lista.length} de ${catalogo.length} cursos`;
}


// ---------------------------------------------------------
// HU4 · Filtrar en vivo: el MISMO render, con otra lista
// ---------------------------------------------------------
const buscador = document.getElementById("buscador");

// Quita tildes para que "mineria" encuentre "minería"
const normalizar = texto => texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

buscador.addEventListener("input", function () {
  const texto = normalizar(buscador.value.trim());
  const filtrados = catalogo.filter(curso => normalizar(curso.nombre).includes(texto));
  render(filtrados);
});


// ---------------------------------------------------------
// HU1 · Experimento de asincronía (mira la consola: 1 → 2 → 3)
// ---------------------------------------------------------
console.log("1. pido los datos…");

fetch("api/cursos/voladura.json")
  .then(function (response) {
    console.log("3. ¡los datos llegaron! (al final)");
  });

console.log("2. sigo trabajando sin esperar");


// ---------------------------------------------------------
// HU3 · Función adaptadora: traduce la estructura de la "API" a la forma limpia de C09
// API:   { title, media.cover.url, tags: [{ tag: { name } }], pricing.list_price ... }
// App:   { nombre, imagen, etiquetas: ["virtual"], precio ... }
// ---------------------------------------------------------
function adaptarCurso(data) {
  return {
    nombre: data.title,
    imagen: data.media?.cover?.url ?? IMAGEN_RESPALDO,         // ?. por si falta media o cover
    alt: data.media?.cover?.alt_text,
    etiquetas: data.tags?.map(t => t.tag.name) ?? [],          // [{tag:{name:"virtual"}}] → ["virtual"]
    precio: data.pricing?.list_price,
    preventa: data.pricing?.presale_price,
    horas: data.schedule?.total_hours
  };
}


// ---------------------------------------------------------
// Logro 1 · Spinner animado mientras llegan los datos
// ---------------------------------------------------------
function mostrarCargando() {
  contenedor.innerHTML = `
    <div class="col-span-full flex flex-col items-center gap-3 py-10 text-slate-500" role="status">
      <div class="w-10 h-10 border-4 border-slate-300 border-t-blue-950 rounded-full animate-spin"></div>
      <p>Cargando cursos…</p>
    </div>`;
  contador.textContent = "";
}

function mostrarError() {
  contenedor.innerHTML = `<p class="col-span-full text-center text-red-600">No se pudo cargar el catálogo. Revisa tu conexión y recarga la página.</p>`;
  contador.textContent = "";
}


// ---------------------------------------------------------
// HU2 + HU4 · Cargar TODOS los cursos en paralelo con Promise.all
// ---------------------------------------------------------
mostrarCargando();

// un fetch por cada id → un array de promesas
const promesas = idsCursos.map(function (id) {
  return fetch(`api/cursos/${id}.json`).then(r => r.json());   // json() también devuelve una promesa
});

Promise.all(promesas)
  .then(function (datos) {               // datos = array con los cursos "crudos", en el mismo orden
    console.log("Datos crudos de la API:", datos);
    catalogo = datos.map(adaptarCurso);  // adapta todos a la forma limpia
    render(catalogo);                    // el MISMO render de C09
  })
  .catch(function (error) {
    console.error(error);
    mostrarError();
  });
