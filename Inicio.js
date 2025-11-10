// ===============================================
// 1. CONSTANTES Y ESTADO GLOBAL
// ===============================================
const URL_DATA = 'data/datos.json'; // Ruta al catálogo de ítems de AstroKits
const listaContenedor = document.getElementById('lista');
const filtroInput = document.getElementById('filtro');
const ordenSelect = document.getElementById('orden');
const carritoPanel = document.getElementById('carrito-panel');
const carritoLista = document.getElementById('carrito-lista');
const carritoContador = document.getElementById('carrito-contador');
const carritoTotalItems = document.getElementById('carrito-total-items');

let dataGlobal = []; // Guarda todos los ítems cargados del JSON
let carrito = [];    // Estado del carrito: [{ id: 101, titulo: "...", precio: 129.99, cantidad: 1 }]


// ===============================================
// 2. LÓGICA DEL CARRITO DE COMPRAS (PEDIDO)
// ===============================================

/**
 * Agrega un ítem al carrito o incrementa su cantidad si ya existe.
 * @param {object} item - El ítem del catálogo (telescopio, accesorio) a agregar.
 */
function agregarACarrito(item) {
    const itemExistente = carrito.find(cartItem => cartItem.id === item.id);

    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        // Añade el ítem con cantidad inicial 1
        carrito.push({
            id: item.id,
            titulo: item.titulo,
            precio: item.precio,
            cantidad: 1
        });
    }

    // Efecto visual (opcional: clase CSS 'animate-pulse' para el botón del carrito)
    const btnCarrito = document.getElementById('btn-carrito');
    btnCarrito.classList.add('animate-pulse');
    setTimeout(() => {
        btnCarrito.classList.remove('animate-pulse');
    }, 500);

    guardarCarritoYActualizarUI();
}

/**
 * Actualiza la interfaz del carrito y el contador del header.
 */
function actualizarCarritoUI() {
    carritoLista.innerHTML = '';
    let totalItems = 0;
    
    // Si el carrito está vacío, muestra un mensaje
    if (carrito.length === 0) {
        const li = document.createElement('li');
        li.textContent = "El carrito está vacío 🚀";
        carritoLista.appendChild(li);
    } else {
        // Renderiza cada ítem y calcula el total
        carrito.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.titulo} x ${item.cantidad}</span> 
                <span style="font-weight: 600;">₡${(item.precio * item.cantidad).toFixed(2)}</span>
            `;
            carritoLista.appendChild(li);

            totalItems += item.cantidad;
        });
    }

    // Actualizar contadores en el header y el panel
    carritoContador.textContent = `(${totalItems})`;
    carritoTotalItems.textContent = totalItems;
}

/**
 * Vacía completamente el carrito.
 */
function vaciarCarrito() {
    carrito = [];
    guardarCarritoYActualizarUI();
}

/**
 * Guarda el carrito en LocalStorage y actualiza la UI.
 */
function guardarCarritoYActualizarUI() {
    localStorage.setItem('carritoAstroKits', JSON.stringify(carrito));
    actualizarCarritoUI();
}

/**
 * Carga el estado del carrito desde LocalStorage al iniciar.
 */
function cargarCarritoInicial() {
    const carritoGuardado = localStorage.getItem('carritoAstroKits');
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
    }
    actualizarCarritoUI();
}

/**
 * Maneja la apertura y cierre del panel del carrito.
 */
function toggleCarritoPanel() {
    const isHidden = carritoPanel.hasAttribute('hidden');
    if (isHidden) {
        carritoPanel.removeAttribute('hidden');
        document.getElementById('btn-carrito').setAttribute('aria-expanded', 'true');
    } else {
        carritoPanel.setAttribute('hidden', '');
        document.getElementById('btn-carrito').setAttribute('aria-expanded', 'false');
    }
}

// ===============================================
// 3. LÓGICA DE DATOS, FILTRO Y ORDEN
// ===============================================

/**
 * Filtra y ordena los datos globales.
 * @param {Array} data - La lista de ítems a procesar.
 * @returns {Array} La lista de ítems procesada.
 */
function procesarDatos(data) {
    let filtrados = data;
    const terminoFiltro = filtroInput.value.toLowerCase();
    const tipoOrden = ordenSelect.value;

    // 1. Filtrado
    if (terminoFiltro) {
        filtrados = data.filter(item => 
            item.titulo.toLowerCase().includes(terminoFiltro) ||
            item.descripcion.toLowerCase().includes(terminoFiltro)
        );
    }

    // 2. Ordenamiento
    filtrados.sort((a, b) => {
        switch (tipoOrden) {
            case 'az':
                return a.titulo.localeCompare(b.titulo);
            case 'za':
                return b.titulo.localeCompare(a.titulo);
            case 'precio_min':
                return a.precio - b.precio;
            default:
                return 0;
        }
    });

    return filtrados;
}

/**
 * Renderiza la lista de ítems en el contenedor del catálogo.
 * @param {Array} items - Los ítems filtrados y ordenados.
 */
function renderCatalog(items) {
    listaContenedor.innerHTML = '';

    if (items.length === 0) {
        listaContenedor.innerHTML = '<li style="grid-column: 1 / -1;">No se encontraron productos que coincidan con la búsqueda estelar.</li>';
        return;
    }

    items.forEach(item => {
        const li = document.createElement('li');
        li.className = 'item';
        li.tabIndex = 0;
        
        const descripcion = item.descripcion || "Descripción no disponible.";

        li.innerHTML = `
            <h3>${item.titulo}</h3>
            <p>${descripcion.substring(0, 100)}...</p>
            <p style="font-size: 1.2em; font-weight: bold; color: var(--color-acento);">₡${item.precio.toFixed(2)}</p>
            <button class="btn-comprar" data-id="${item.id}">Añadir al Pedido</button>
        `;

        // Añadir Event Listener al botón de compra dinámicamente
        const btnComprar = li.querySelector('.btn-comprar');
        // Encuentra el ítem original en dataGlobal por ID antes de añadirlo
        const itemOriginal = dataGlobal.find(d => d.id === item.id);
        
        btnComprar.addEventListener('click', () => {
             // Usar itemOriginal para asegurar que tenemos todas las propiedades si el catálogo ha sido filtrado
            agregarACarrito(itemOriginal); 
        });
        
        listaContenedor.appendChild(li);
    });
}

/**
 * Función principal para cargar el JSON.
 */
async function cargar() {
    try {
        const response = await fetch(URL_DATA);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        dataGlobal = await response.json();
        
        // Al cargar, procesa y renderiza todo
        const itemsIniciales = procesarDatos(dataGlobal);
        renderCatalog(itemsIniciales);

    } catch (error) {
        console.error("Error al cargar los datos:", error);
        listaContenedor.innerHTML = '<li style="color: var(--color-acento); grid-column: 1 / -1;">Error al cargar los datos del catálogo estelar. Asegúrate de que `data/datos.json` exista y sea válido.</li>';
    }
}

// ===============================================
// 4. INICIALIZACIÓN Y EVENTOS
// ===============================================

function init() {
    // 1. Carga los datos del JSON
    cargar();

    // 2. Carga el carrito guardado
    cargarCarritoInicial();

    // 3. Eventos para Filtrado y Ordenamiento
    const handleUpdate = () => {
        const itemsProcesados = procesarDatos(dataGlobal);
        renderCatalog(itemsProcesados);
    };

    filtroInput.addEventListener('input', handleUpdate);
    ordenSelect.addEventListener('change', handleUpdate);

    // 4. Eventos del Carrito
    document.getElementById('btn-carrito').addEventListener('click', toggleCarritoPanel);
    document.getElementById('btn-cerrar-carrito').addEventListener('click', toggleCarritoPanel);
    document.getElementById('btn-vaciar').addEventListener('click', vaciarCarrito);

    // 5. Nota: La lógica para el árbol debe ir en un archivo js/tree.js separado
    console.log("Se cargó js/app.js. El siguiente paso es crear el js/tree.js para el árbol de categorías.");
}

// Iniciar la aplicación
document.addEventListener('DOMContentLoaded', init);