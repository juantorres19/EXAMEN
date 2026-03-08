const STORAGE_KEY = "carritoBurger";

document.addEventListener("DOMContentLoaded", () => {
  inicializarBotonesProductos();
  actualizarContadorCarrito();
});

function inicializarBotonesProductos() {
  const botones = document.querySelectorAll(".btn-product");

  botones.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".card.producto");

      if (!card) {
        console.error("No se encontró la card del producto.");
        return;
      }

      const producto = {
        id: card.dataset.id,
        nombre: card.dataset.name,
        precio: Number(card.dataset.price),
        imagen: card.dataset.image,
        cantidad: 1
      };

      if (!producto.id || !producto.nombre || Number.isNaN(producto.precio)) {
        console.error("El producto no tiene data attributes completos.");
        return;
      }

      agregarAlCarrito(producto);
      actualizarContadorCarrito();
      mostrarNotificacion(`${producto.nombre} agregado al carrito`);
    });
  });
}

function obtenerCarrito() {
  const carrito = localStorage.getItem(STORAGE_KEY);
  return carrito ? JSON.parse(carrito) : [];
}

function guardarCarrito(carrito) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function agregarAlCarrito(producto) {
  const carrito = obtenerCarrito();

  const existente = carrito.find(item => item.id === producto.id);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push(producto);
  }

  guardarCarrito(carrito);
}

function actualizarContadorCarrito() {
  const contador = document.querySelector(".contar-pro");
  if (!contador) return;

  const carrito = obtenerCarrito();
  const total = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  contador.textContent = total;
}

function mostrarNotificacion(mensaje) {
  let notificacion = document.getElementById("notificacion-carrito");

  if (!notificacion) {
    notificacion = document.createElement("div");
    notificacion.id = "notificacion-carrito";
    notificacion.style.position = "fixed";
    notificacion.style.top = "20px";
    notificacion.style.right = "20px";
    notificacion.style.background = "#28a745";
    notificacion.style.color = "#fff";
    notificacion.style.padding = "12px 18px";
    notificacion.style.borderRadius = "8px";
    notificacion.style.zIndex = "9999";
    notificacion.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
    document.body.appendChild(notificacion);
  }

  notificacion.textContent = mensaje;
  notificacion.style.display = "block";

  clearTimeout(notificacion._timeout);
  notificacion._timeout = setTimeout(() => {
    notificacion.style.display = "none";
  }, 2000);
}