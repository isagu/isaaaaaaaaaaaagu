const productos = [
  { id: 1, titulo: "Telescopio SkyMaster 80x90", categoria: "Equipos", precio: 95000, imagen: "telescopio.jpg" },
  { id: 2, titulo: "Orion StarSeeker IV", categoria: "Equipos", precio: 145000, imagen: "orion.jpg" },
  { id: 3, titulo: "Binoculares Celestron G2", categoria: "Equipos", precio: 48000, imagen: "img/adios.jpg" },
  { id: 4, titulo: "Mapa del Cielo 2025", categoria: "Accesorios", precio: 12000, imagen: "mapa.jpg" },
  { id: 5, titulo: "Póster del Sistema Solar", categoria: "Accesorios", precio: 8000, imagen: "poster.jpg" },
  { id: 6, titulo: "Libro Guía del Universo", categoria: "Libros", precio: 18500, imagen: "libro.jpg" },
  { id: 7, titulo: "Camisa constelaciones", categoria: "Ropa", precio: 13500, imagen: "camisa.jpg" },
  { id: 8, titulo: "Taza astronauta", categoria: "Accesorios", precio: 7500, imagen: "taza.jpg" },
  { id: 9, titulo: "Lámpara Luna 3D", categoria: "Decoración", precio: 22000, imagen: "luna.jpg" },
  { id: 10, titulo: "Figuras de planetas", categoria: "Decoración", precio: 16500, imagen: "planetas.jpg" }
];

const lista = document.getElementById("lista");
const filtro = document.getElementById("filtro");
const orden = document.getElementById("orden");
const filtroCategoria = document.getElementById("filtro-categoria");
const tplProducto = document.getElementById("tpl-producto");

const categorias = [...new Set(productos.map(p => p.categoria))];
categorias.forEach(cat => {
  const opt = document.createElement("option");
  opt.value = cat;
  opt.textContent = cat;
  filtroCategoria.appendChild(opt);
});

function renderProductos() {
  const texto = filtro.value.toLowerCase();
  const cat = filtroCategoria.value;

  let filtrados = productos.filter(p => p.titulo.toLowerCase().includes(texto));
  if (cat !== "todos") filtrados = filtrados.filter(p => p.categoria === cat);

  filtrados.sort((a, b) => {
    switch (orden.value) {
      case "az": return a.titulo.localeCompare(b.titulo);
      case "za": return b.titulo.localeCompare(a.titulo);
      case "precio-asc": return a.precio - b.precio;
      case "precio-desc": return b.precio - a.precio;
      default: return 0;
    }
  });

  lista.innerHTML = "";
  filtrados.forEach(prod => {
    const card = tplProducto.content.cloneNode(true);
    const img = card.querySelector(".producto-imagen");
    const titulo = card.querySelector(".producto-titulo");
    const precio = card.querySelector(".producto-precio");
    const btnAdd = card.querySelector(".btn-agregar");
    const btnDetalle = card.querySelector(".btn-detalle");

    img.src = `img/${prod.imagen}`;
    titulo.textContent = prod.titulo;
    precio.textContent = `₡${prod.precio.toLocaleString()}`;
    btnAdd.addEventListener("click", () => agregarAlCarrito(prod));
    btnDetalle.addEventListener("click", () => mostrarDetalle(prod));

    lista.appendChild(card);
  });
}

const modal = document.getElementById("modal-detalle");
const modalContent = document.getElementById("modal-detalle-content");
const modalAdd = document.getElementById("modal-add-cart");
const modalClose = modal.querySelector(".modal-close");
let productoActual = null;

function mostrarDetalle(prod) {
  modal.setAttribute("aria-hidden", "false");
  productoActual = prod;
  modalContent.innerHTML = `
    <img src="img/${prod.imagen}" alt="${prod.titulo}">
    <h4>${prod.titulo}</h4>
    <p>Categoría: ${prod.categoria}</p>
    <p><strong>Precio:</strong> ₡${prod.precio.toLocaleString()}</p>
  `;
}
modalAdd.addEventListener("click", () => { if (productoActual) agregarAlCarrito(productoActual); cerrarModal(); });
modalClose.addEventListener("click", cerrarModal);
modal.addEventListener("click", e => { if (e.target === modal) cerrarModal(); });
function cerrarModal() { modal.setAttribute("aria-hidden", "true"); productoActual = null; }

filtro.addEventListener("input", renderProductos);
orden.addEventListener("change", renderProductos);
filtroCategoria.addEventListener("change", renderProductos);
renderProductos();

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

const carritoPanel = document.getElementById("carrito");
const listaCarrito = document.getElementById("carrito-lista");
const totalCarrito = document.getElementById("carrito-total");
const countCarrito = document.getElementById("carrito-count");

const btnAbrir = document.getElementById("btn-open-carrito");
const btnCerrar = document.getElementById("btn-close-carrito");
const btnVaciar = document.getElementById("btn-vaciar");
const btnCheckout = document.getElementById("btn-checkout");

function actualizarCarrito() {
  listaCarrito.innerHTML = "";
  let total = 0;
  carrito.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.titulo} — ₡${item.precio.toLocaleString()}`;
    listaCarrito.appendChild(li);
    total += item.precio;
  });
  totalCarrito.textContent = `Total: ₡${total.toLocaleString()}`;
  countCarrito.textContent = carrito.length;
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function agregarAlCarrito(item) {
  carrito.push(item);
  actualizarCarrito();
  abrirCarrito();
}

function abrirCarrito() {
  carritoPanel.setAttribute("aria-hidden", "false");
}
function cerrarCarrito() {
  carritoPanel.setAttribute("aria-hidden", "true");
}

btnAbrir.addEventListener("click", abrirCarrito);
btnCerrar.addEventListener("click", cerrarCarrito);
btnVaciar.addEventListener("click", () => { carrito = []; actualizarCarrito(); });
btnCheckout.addEventListener("click", () => {
  if (carrito.length === 0) alert("Tu carrito está vacío 🌌");
  else {
    alert("¡Gracias por tu compra galáctica! 🚀");
    carrito = [];
    actualizarCarrito();
    cerrarCarrito();
  }
});
actualizarCarrito();

function initTree() {
  const tree = document.getElementById("tree");
  const categorias = {};

  // Agrupa los productos por categoría
  productos.forEach(p => {
    if (!categorias[p.categoria]) categorias[p.categoria] = [];
    categorias[p.categoria].push(p);
  });

  // Recorre las categorías y crea los nodos
  for (const [categoria, items] of Object.entries(categorias)) {
    const liCat = makeNode(categoria);
    const ulItems = document.createElement("ul");

    items.forEach(it => {
      const li = document.createElement("li");
      li.textContent = `${it.titulo} — ₡${it.precio.toLocaleString()}`;
      ulItems.appendChild(li);
    });

    liCat.appendChild(ulItems);
    tree.appendChild(liCat);
  }
}

function makeNode(text) {
  const li = document.createElement("li");
  const btn = document.createElement("button");
  btn.textContent = "▶";
  const span = document.createElement("span");
  span.textContent = ` ${text}`;
  li.setAttribute("aria-expanded", "false");

  btn.addEventListener("click", () => toggleNode(li, btn));
  li.append(btn, span);
  return li;
}

function toggleNode(li, btn) {
  const expanded = li.getAttribute("aria-expanded") === "true";
  li.setAttribute("aria-expanded", String(!expanded));
  btn.textContent = expanded ? "▶" : "▼";
}

// Inicializa el árbol
initTree();
