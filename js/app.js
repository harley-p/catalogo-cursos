// =========================================================
// Pulso Training · Catálogo de cursos
// Lab 09 (Code 201): JavaScript moderno y render dinámico
//
// Hoy los datos son un ARRAY LOCAL. En C10 vendrán de un archivo JSON con fetch.
// Cada curso tiene propiedades claras y directas (como nombre, imagen y tipos en la Pokédex):
//   nombre, imagen, etiquetas (array: modalidad + área), precio, preventa, horas
// =========================================================

const cursosLocal = [
  {
    nombre: "Fundamentos de QA/QC en minería",
    imagen: "img/qa-qc.jpg",
    alt: "Excavadora carga material en un camión minero",
    etiquetas: ["virtual", "minería"],
    precio: 950,
    preventa: 870,
    horas: 48
  },
  {
    nombre: "Eficiencia y seguridad en procesos de voladura",
    imagen: "img/voladura.jpg",
    alt: "Trabajador con chaleco reflectivo sostiene su casco de seguridad",
    etiquetas: ["virtual", "seguridad", "minería"],
    precio: 530,
    preventa: 470,
    horas: 24
  },
  {
    nombre: "Train the Trainer",
    imagen: "img/train-the-trainer.jpg",
    alt: "Equipo de mineros con casco revisa un plano en una labor subterránea",
    etiquetas: ["virtual", "formación"],
    precio: 1250,
    preventa: 1100,
    horas: 36
  }
];

// Logro 2 · Spread e inmutabilidad: el programa se agrega SIN mutar cursosLocal.
// [...cursosLocal, nuevo] crea un array NUEVO con los 3 cursos + el programa.
const programaCierre = {
  nombre: "Programa de actualización en cierre de minas y rehabilitación minera",
  imagen: "img/cierre-minas.jpg",
  alt: "Dos niños siembran plantones en un campo",
  etiquetas: ["virtual", "ambiental", "programa"],
  precio: 4000,
  preventa: 3000,
  horas: 36
};
const catalogo = [...cursosLocal, programaCierre];
// Prueba en consola: cursosLocal sigue teniendo 3; catalogo tiene 4
console.log("cursosLocal:", cursosLocal.length, "· catalogo:", catalogo.length);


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


render(catalogo);   // ¡píntalo!
