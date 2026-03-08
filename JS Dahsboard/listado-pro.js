/**
 * Se define la constante del API URL del servidor para la gestión de productos.
 * Utilizada tanto en el listado como en la creación/edición.
 */
const API_URL = "http://localhost:3000/api/productos";

/**
 * Evento que dispara la carga de datos una vez que el navegador 
 * ha terminado de procesar el HTML inicial.
 */
document.addEventListener("DOMContentLoaded", () => {
  cargarProductos();
});

/**
 * Función asíncrona que consulta la API y renderiza la tabla de productos.
 */
async function cargarProductos() {
  const tbody = document.getElementById("tabla-productos-body");
  const mensaje = document.getElementById("mensaje-productos");

  // Si no existe el cuerpo de la tabla en el DOM, se detiene la ejecución.
  if (!tbody) return;

  // Inserta un mensaje visual temporal mientras se espera la respuesta de la API.
  tbody.innerHTML = `
    <tr>
      <td colspan="7">Cargando productos...</td>
    </tr>
  `;

  try {
    // Realiza la petición GET a la API.
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const productos = await response.json();

    // Valida si la respuesta es un array válido y si contiene elementos.
    if (!Array.isArray(productos) || productos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">No hay productos registrados.</td>
        </tr>
      `;
      return;
    }

    // Mapea el array de productos para generar las filas de la tabla dinámicamente.
    tbody.innerHTML = productos.map(producto => `
      <tr>
        <td>${producto.id ?? ""}</td>
        <td>${escapeHTML(producto.nombre ?? "")}</td>
        <td>${escapeHTML(producto.descripcion ?? "")}</td>
        <td>$${formatearPrecio(producto.precio)}</td>
        <td>${producto.stock ?? 0}</td>
        <td>
          ${
            producto.imagen
              ? `<img src="${escapeAttribute(producto.imagen)}" alt="${escapeAttribute(producto.nombre ?? "Producto")}" width="60">`
              : "Sin imagen"
          }
        </td>
        <td>
          <button type="button" onclick="editarProducto(${producto.id})">Editar</button>
          <button type="button" onclick="eliminarProducto(${producto.id})">Eliminar</button>
        </td>
      </tr>
    `).join(""); // Une todas las filas en un solo string de HTML.

    // Notifica el éxito de la carga en el contenedor de mensajes si existe.
    if (mensaje) {
      mensaje.textContent = "Productos cargados correctamente.";
      mensaje.className = "mensaje-exito";
    }
  } catch (error) {
    console.error("Error al cargar productos:", error);

    // Muestra un estado de error dentro de la tabla para informar al usuario.
    tbody.innerHTML = `
      <tr>
        <td colspan="7">No se pudieron cargar los productos.</td>
      </tr>
    `;

    if (mensaje) {
      mensaje.textContent = "Error al cargar productos.";
      mensaje.className = "mensaje-error";
    }
  }
}

/**
 * Redirige al usuario al formulario de edición pasando el ID por la URL.
 * @param {number|string} id - El identificador único del producto.
 */
function editarProducto(id) {
  window.location.href = `crear-pro.html?id=${id}`;
}

/**
 * Función provisional para manejar la eliminación de productos.
 * Actualmente solo registra en consola.
 * @param {number|string} id - El identificador único del producto.
 */
function eliminarProducto(id) {
  console.log("Eliminar producto con id:", id);
  // Esto lo conectamos después con DELETE /api/productos/:id
}

/**
 * Convierte un valor numérico a formato de moneda (Pesos Colombianos).
 * @param {number|string} valor - El precio bruto.
 * @returns {string} Precio formateado con decimales y separadores de miles.
 */
function formatearPrecio(valor) {
  const numero = Number(valor) || 0;
  return numero.toLocaleString("es-CO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Escapa caracteres especiales de HTML para prevenir vulnerabilidades XSS al insertar texto.
 * @param {string} texto - Cadena original.
 */
function escapeHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Escapa comillas dobles específicamente para su uso seguro dentro de atributos HTML (como src o alt).
 * @param {string} texto - Cadena original.
 */
function escapeAttribute(texto) {
  return String(texto).replace(/"/g, "&quot;");
}