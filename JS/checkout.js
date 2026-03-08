const STORAGE_KEY = "carritoBurger";
const API_CLIENTES = "http://localhost:3000/api/clientes";
const API_PEDIDOS = "http://localhost:3000/api/pedidos";

const COSTO_DOMICILIO = 5.00;
const IMPUESTO_PORCENTAJE = 0.19;
const RECARGO_CONTRAENTREGA = 0.05;

document.addEventListener("DOMContentLoaded", () => {
  renderizarResumenCheckout();
  inicializarFormularioCheckout();
  inicializarMetodoPago();
});

function inicializarFormularioCheckout() {
  const form = document.getElementById("form-checkout");

  if (!form) {
    console.error('No se encontró el formulario con id="form-checkout"');
    return;
  }

  form.addEventListener("submit", procesarPedido);
}

function inicializarMetodoPago() {
  const radios = document.querySelectorAll('input[name="metodo-pago"]');

  radios.forEach((radio) => {
    radio.addEventListener("change", () => {
      renderizarResumenCheckout();
    });
  });
}

function obtenerCarrito() {
  const carritoGuardado = localStorage.getItem(STORAGE_KEY);
  return carritoGuardado ? JSON.parse(carritoGuardado) : [];
}

function guardarCarrito(carrito) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function obtenerMetodoPagoSeleccionado() {
  const seleccionado = document.querySelector('input[name="metodo-pago"]:checked');
  return seleccionado ? seleccionado.value : "";
}

function calcularTotales(carrito) {
  const subtotal = carrito.reduce((acc, item) => {
    return acc + (Number(item.precio) * Number(item.cantidad));
  }, 0);

  const domicilio = carrito.length ? COSTO_DOMICILIO : 0;
  const impuestos = subtotal * IMPUESTO_PORCENTAJE;

  const metodoPago = obtenerMetodoPagoSeleccionado();
  const recargoMetodo =
    metodoPago === "contra-entrega"
      ? subtotal * RECARGO_CONTRAENTREGA
      : 0;

  const total = subtotal + domicilio + impuestos + recargoMetodo;

  return {
    subtotal,
    domicilio,
    impuestos,
    recargoMetodo,
    total,
    metodoPago
  };
}

function renderizarResumenCheckout() {
  const contenedor = document.getElementById("detalle-productos-checkout");
  const totalElemento = document.getElementById("total-checkout");

  if (!contenedor || !totalElemento) {
    console.error("No se encontraron los elementos del resumen del checkout.");
    return;
  }

  const carrito = obtenerCarrito();

  if (!carrito.length) {
    contenedor.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-16">
        <span class="lead">Tu carrito está vacío</span>
        <span class="lead">$0.00</span>
      </div>
    `;
    totalElemento.textContent = "$0.00";
    return;
  }

  const { subtotal, domicilio, impuestos, recargoMetodo, total, metodoPago } = calcularTotales(carrito);

  const filasProductos = carrito.map((producto) => {
    const subtotalProducto = Number(producto.precio) * Number(producto.cantidad);

    return `
      <div class="d-flex justify-content-between align-items-center mb-16">
        <div>
          <span class="lead d-block">${escapeHTML(producto.nombre)}</span>
          <small>Cantidad: ${producto.cantidad}</small>
        </div>
        <span class="lead">${formatearMoneda(subtotalProducto)}</span>
      </div>
    `;
  }).join("");

  contenedor.innerHTML = `
    ${filasProductos}

    <hr>

    <div class="d-flex justify-content-between align-items-center mb-16">
      <span class="lead">Subtotal</span>
      <span class="lead">${formatearMoneda(subtotal)}</span>
    </div>

    <div class="d-flex justify-content-between align-items-center mb-16">
      <span class="lead">Domicilio</span>
      <span class="lead">${formatearMoneda(domicilio)}</span>
    </div>

    <div class="d-flex justify-content-between align-items-center mb-16">
      <span class="lead">Impuestos</span>
      <span class="lead">${formatearMoneda(impuestos)}</span>
    </div>

    <div class="d-flex justify-content-between align-items-center mb-16">
      <span class="lead">Recargo método (${metodoPago || "sin seleccionar"})</span>
      <span class="lead">${formatearMoneda(recargoMetodo)}</span>
    </div>
  `;

  totalElemento.textContent = formatearMoneda(total);
}

async function procesarPedido(e) {
  e.preventDefault();

  const carrito = obtenerCarrito();

  if (!carrito.length) {
    mostrarMensajeCheckout("El carrito está vacío.", "error");
    return;
  }

  const datos = obtenerDatosFormulario();
  const errores = validarFormularioCheckout(datos);

  if (errores.length) {
    mostrarMensajeCheckout(errores.join(" "), "error");
    return;
  }

  try {
    bloquearBoton(true);

    const idCliente = await obtenerOCrearCliente(datos);

    if (!idCliente) {
      throw new Error("No se pudo obtener el id del cliente.");
    }

    const { domicilio } = calcularTotales(carrito);

    const payloadPedido = {
      id_cliente: Number(idCliente),
      descuento: 0,
      metodo_pago: datos.metodoPago,
      aumento: Number(domicilio.toFixed(2)),
      productos: carrito.map((item) => ({
        id_producto: Number(item.id),
        precio: Number(item.precio),
        cantidad: Number(item.cantidad)
      }))
    };

    console.log("Payload enviado a /api/pedidos:", payloadPedido);

    const response = await fetch(API_PEDIDOS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payloadPedido)
    });

    const resultado = await response.json();
    console.log("Respuesta /api/pedidos:", resultado);

    if (!response.ok) {
      throw new Error(resultado.message || "No se pudo crear el pedido.");
    }

    localStorage.setItem("ultimoPedido", JSON.stringify({
    id_pedido: resultado.id || resultado.id_pedido || null,
    fecha: new Date().toISOString()
    }));

    guardarCarrito([]);
    window.location.href = "thankyou.html";

  } catch (error) {
    console.error("Error al procesar pedido:", error);
    mostrarMensajeCheckout(error.message || "Falló la conexión con el servidor.", "error");
  } finally {
    bloquearBoton(false);
  }
}

function obtenerDatosFormulario() {
  return {
    nombres: document.getElementById("nombres-checkout")?.value.trim() || "",
    apellidos: document.getElementById("apellidos-checkout")?.value.trim() || "",
    email: document.getElementById("email-checkout")?.value.trim() || "",
    celular: document.getElementById("celular-checkout")?.value.trim() || "",
    direccion: document.getElementById("direccion-checkout")?.value.trim() || "",
    direccion2: document.getElementById("direccion2-checkout")?.value.trim() || "",
    notas: document.getElementById("notas-checkout")?.value.trim() || "",
    metodoPago: obtenerMetodoPagoSeleccionado()
  };
}

function validarFormularioCheckout(datos) {
  const errores = [];

  if (!datos.nombres) errores.push("Los nombres son obligatorios.");
  if (!datos.apellidos) errores.push("Los apellidos son obligatorios.");
  if (!datos.email) errores.push("El email es obligatorio.");
  if (!datos.celular) errores.push("El celular es obligatorio.");
  if (!datos.direccion) errores.push("La dirección es obligatoria.");
  if (!datos.metodoPago) errores.push("Debes seleccionar un método de pago.");

  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (datos.email && !regexEmail.test(datos.email)) {
    errores.push("Debes ingresar un email válido.");
  }

  return errores;
}

async function obtenerOCrearCliente(datos) {
  const responseClientes = await fetch(API_CLIENTES);
  const clientes = await responseClientes.json();

  if (!responseClientes.ok) {
    throw new Error("No se pudo consultar la lista de clientes.");
  }

  const existente = Array.isArray(clientes)
    ? clientes.find((c) => (c.email || "").toLowerCase() === datos.email.toLowerCase())
    : null;

  if (existente && existente.id_cliente) {
    console.log("Cliente existente reutilizado:", existente);
    return existente.id_cliente;
  }

  const payloadCliente = {
    nombre: datos.nombres,
    apellido: datos.apellidos,
    email: datos.email,
    celular: datos.celular,
    direccion: datos.direccion,
    direccion2: datos.direccion2,
    descripcion: datos.notas
  };

  console.log("Payload enviado a /api/clientes:", payloadCliente);

  const responseCrear = await fetch(API_CLIENTES, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payloadCliente)
  });

  const resultadoCrear = await responseCrear.json();
  console.log("Respuesta /api/clientes:", resultadoCrear);

  if (!responseCrear.ok) {
    throw new Error(resultadoCrear.message || "No se pudo crear el cliente.");
  }

  return resultadoCrear.id;
}

function bloquearBoton(estado) {
  const boton = document.querySelector('#form-checkout button[type="submit"]');

  if (!boton) return;

  boton.disabled = estado;
  boton.textContent = estado ? "Procesando..." : "Place Order";
}

function mostrarMensajeCheckout(texto, tipo = "error") {
  let mensaje = document.getElementById("mensaje-checkout");

  if (!mensaje) {
    mensaje = document.createElement("div");
    mensaje.id = "mensaje-checkout";
    mensaje.style.marginBottom = "20px";

    const form = document.getElementById("form-checkout");
    if (form) {
      form.prepend(mensaje);
    } else {
      document.body.prepend(mensaje);
    }
  }

  mensaje.textContent = texto;
  mensaje.className = tipo === "error" ? "alert alert-danger" : "alert alert-success";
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