
const productos = [
  { id: 1, titulo: "Telescopio SkyMaster 80x90", categoria: "Equipos", precio: 95000, imagen: "binoculares2.webp" },
  { id: 2, titulo: "Orion StarSeeker IV", categoria: "Equipos", precio: 145000, imagen: "telescopio.jpg" },
  { id: 3, titulo: "Binoculares Celestron G2", categoria: "Equipos", precio: 48000, imagen: "adios.jpg" },
  { id: 4, titulo: "Mapa del Cielo 2025", categoria: "Accesorios", precio: 12000, imagen: "mapa 2.webp" },
  { id: 5, titulo: "Póster del Sistema Solar", categoria: "Accesorios", precio: 8000, imagen: "poster.jpg" },
  { id: 6, titulo: "Libro Guía del Universo", categoria: "Libros", precio: 18500, imagen: "libro2.jpg" },
  { id: 7, titulo: "Camisa constelaciones", categoria: "Ropa", precio: 13500, imagen: "camisa.png" },
  { id: 8, titulo: "Taza astronauta", categoria: "Accesorios", precio: 7500, imagen: "taza.jpg" },
  { id: 9, titulo: "Lámpara Luna 3D", categoria: "Decoración", precio: 22000, imagen: "luna.jpg" },
  { id: 10, titulo: "Figuras de planetas", categoria: "Decoración", precio: 16500, imagen: "planetas.jpg" }
];

const lista = document.getElementById("lista");
const filtro = document.getElementById("filtro");
const orden = document.getElementById("orden");
const filtroCategoria = document.getElementById("filtro-categoria");
const tplProducto = document.getElementById("tpl-producto");

// llenar categorías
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
    card.querySelector(".producto-imagen").src = `img/${prod.imagen}`;
    card.querySelector(".producto-titulo").textContent = prod.titulo;
    card.querySelector(".producto-precio").textContent = `₡${prod.precio.toLocaleString()}`;
    card.querySelector(".btn-agregar").addEventListener("click", () => agregarAlCarrito(prod));
    lista.appendChild(card);
  });
}

filtro.addEventListener("input", renderProductos);
orden.addEventListener("change", renderProductos);
filtroCategoria.addEventListener("change", renderProductos);
renderProductos();

// Carrito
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
