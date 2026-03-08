const STORAGE_KEY = "carritoBurger";
const COSTO_DOMICILIO = 5.00;
const DESCUENTO = 0.00;

document.addEventListener("DOMContentLoaded", () => {
  renderizarCarrito();
});

function obtenerCarrito() {
  const carritoGuardado = localStorage.getItem(STORAGE_KEY);
  return carritoGuardado ? JSON.parse(carritoGuardado) : [];
}

function guardarCarrito(carrito) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function renderizarCarrito() {
  const tbody = document.getElementById("carrito-items");

  if (!tbody) {
    console.error('No se encontró el tbody con id="carrito-items"');
    return;
  }

  const carrito = obtenerCarrito();

  if (!carrito.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center">Tu carrito está vacío.</td>
      </tr>
    `;
    actualizarResumen([]);
    return;
  }

  tbody.innerHTML = carrito.map(producto => {
    const subtotal = producto.precio * producto.cantidad;

    return `
      <tr>
        <td class="product-block">
          <button type="button" class="remove-from-cart-btn border-0 bg-transparent" onclick="eliminarProducto('${producto.id}')">
            <i class="fa-solid fa-x"></i>
          </button>
          <img src="${escapeHTML(producto.imagen)}" alt="${escapeHTML(producto.nombre)}" width="70">
          <span class="h6 ms-2">${escapeHTML(producto.nombre)}</span>
        </td>

        <td>
          <p class="lead color-black mb-0">${formatearMoneda(producto.precio)}</p>
        </td>

        <td>
          <div class="quantity quantity-wrap d-flex align-items-center gap-2">
            <button type="button" class="decrement border-0 bg-transparent" onclick="disminuirCantidad('${producto.id}')">
              <i class="fa-solid fa-minus"></i>
            </button>

            <input
              type="number"
              min="1"
              value="${producto.cantidad}"
              class="number text-center"
              style="width: 60px;"
              onchange="cambiarCantidad('${producto.id}', this.value)"
            >

            <button type="button" class="increment border-0 bg-transparent" onclick="aumentarCantidad('${producto.id}')">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
        </td>

        <td>
          <h6 class="mb-0">${formatearMoneda(subtotal)}</h6>
        </td>
      </tr>
    `;
  }).join("");

  actualizarResumen(carrito);
}

function cambiarCantidad(id, nuevaCantidad) {
  const cantidad = Number(nuevaCantidad);

  if (!Number.isInteger(cantidad) || cantidad < 1) {
    renderizarCarrito();
    return;
  }

  const carrito = obtenerCarrito();
  const producto = carrito.find(item => String(item.id) === String(id));

  if (!producto) return;

  producto.cantidad = cantidad;
  guardarCarrito(carrito);
  renderizarCarrito();
}

function aumentarCantidad(id) {
  const carrito = obtenerCarrito();
  const producto = carrito.find(item => String(item.id) === String(id));

  if (!producto) return;

  producto.cantidad += 1;
  guardarCarrito(carrito);
  renderizarCarrito();
}

function disminuirCantidad(id) {
  const carrito = obtenerCarrito();
  const producto = carrito.find(item => String(item.id) === String(id));

  if (!producto) return;

  if (producto.cantidad > 1) {
    producto.cantidad -= 1;
    guardarCarrito(carrito);
    renderizarCarrito();
  }
}

function eliminarProducto(id) {
  const carrito = obtenerCarrito();
  const nuevoCarrito = carrito.filter(item => String(item.id) !== String(id));

  guardarCarrito(nuevoCarrito);
  renderizarCarrito();
}

function actualizarResumen(carrito) {
  const subtotalElemento = document.getElementById("subtotal-resumen");
  const domicilioElemento = document.getElementById("domicilio-resumen");
  const descuentoElemento = document.getElementById("descuento-resumen");
  const totalElemento = document.getElementById("total-resumen");

  const subtotal = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
  const domicilio = carrito.length ? COSTO_DOMICILIO : 0;
  const descuento = DESCUENTO;
  const total = subtotal + domicilio - descuento;

  if (subtotalElemento) subtotalElemento.textContent = formatearMoneda(subtotal);
  if (domicilioElemento) domicilioElemento.textContent = formatearMoneda(domicilio);
  if (descuentoElemento) descuentoElemento.textContent = formatearMoneda(descuento);
  if (totalElemento) totalElemento.textContent = formatearMoneda(total);
}

function formatearMoneda(valor) {
  return `$${Number(valor).toFixed(2)}`;
}

function escapeHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}