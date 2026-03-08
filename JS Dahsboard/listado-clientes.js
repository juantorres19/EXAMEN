/**
 * Endpoint de la API para la gestión de clientes.
 */
const API_URL_CLIENTES = "http://localhost:3000/api/clientes";

/**
 * Variable global para almacenar los clientes en memoria.
 * Permite realizar filtrados rápidos sin volver a consultar al servidor.
 */
let clientesCache = [];

/**
 * Evento inicializador: carga los clientes y configura el buscador
 * una vez que el DOM está listo.
 */
document.addEventListener("DOMContentLoaded", () => {
  const buscador = document.getElementById("buscador-clientes");

  cargarClientes();

  // Escucha cambios en el input de búsqueda para filtrar en tiempo real
  if (buscador) {
    buscador.addEventListener("input", filtrarClientes);
  }
});

/**
 * Obtiene la lista completa de clientes desde la API.
 */
async function cargarClientes() {
  const tbody = document.getElementById("tabla-clientes");
  const mensaje = document.getElementById("mensaje-clientes");

  // Validación de la existencia de la tabla en el HTML
  if (!tbody) {
    console.error('No se encontró el tbody con id="tabla-clientes"');
    return;
  }

  // Estado visual de carga
  tbody.innerHTML = `
    <tr>
      <td colspan="7">Cargando clientes...</td>
    </tr>
  `;

  try {
    const response = await fetch(API_URL_CLIENTES);

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const clientes = await response.json();
    // Guarda los datos en la caché y asegura que sea un array
    clientesCache = Array.isArray(clientes) ? clientes : [];

    renderizarClientes(clientesCache);

    if (mensaje) {
      mensaje.textContent = "Clientes cargados correctamente.";
      mensaje.className = "alert alert-success";
    }
  } catch (error) {
    console.error("Error al cargar clientes:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="7">No se pudieron cargar los clientes.</td>
      </tr>
    `;

    if (mensaje) {
      mensaje.textContent = "Error al cargar clientes.";
      mensaje.className = "alert alert-danger";
    }
  }
}

/**
 * Genera las filas de la tabla dinámicamente basándose en un array de clientes.
 * @param {Array} clientes - Lista de objetos cliente a mostrar.
 */
function renderizarClientes(clientes) {
  const tbody = document.getElementById("tabla-clientes");

  if (!tbody) return;

  // Manejo de caso sin registros
  if (!clientes.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">No hay clientes registrados.</td>
      </tr>
    `;
    return;
  }

  // Generación de filas mediante template strings y mapeo de datos
  tbody.innerHTML = clientes.map(cliente => `
    <tr>
      <td>${cliente.id_cliente ?? ""}</td>
      <td>${escapeHTML(cliente.nombre ?? "")}</td>
      <td>${escapeHTML(cliente.apellido ?? "")}</td>
      <td>${escapeHTML(cliente.email ?? "")}</td>
      <td>${escapeHTML(cliente.celular ?? "")}</td>
      <td>${escapeHTML(cliente.direccion ?? "")}</td>
      <td>
        <button
          type="button"
          class="btn btn-warning btn-sm me-1"
          onclick="editarCliente(${cliente.id_cliente})"
        >
          Editar
        </button>
        <button
          type="button"
          class="btn btn-danger btn-sm"
          onclick="eliminarCliente(${cliente.id_cliente})"
        >
          Eliminar
        </button>
      </td>
    </tr>
  `).join("");
}

/**
 * Filtra los clientes almacenados en clientesCache basándose en el texto del buscador.
 */
function filtrarClientes() {
  const texto = document.getElementById("buscador-clientes")?.value.toLowerCase().trim() || "";

  // Filtra por múltiples campos (nombre, apellido, email, celular o dirección)
  const clientesFiltrados = clientesCache.filter(cliente => {
    const nombre = (cliente.nombre || "").toLowerCase();
    const apellido = (cliente.apellido || "").toLowerCase();
    const email = (cliente.email || "").toLowerCase();
    const celular = (cliente.celular || "").toLowerCase();
    const direccion = (cliente.direccion || "").toLowerCase();

    return (
      nombre.includes(texto) ||
      apellido.includes(texto) ||
      email.includes(texto) ||
      celular.includes(texto) ||
      direccion.includes(texto)
    );
  });

  renderizarClientes(clientesFiltrados);
}

/**
 * Redirige a la página del formulario pasando el ID como parámetro de consulta.
 * @param {number|string} id - ID del cliente a editar.
 */
function editarCliente(id) {
  window.location.href = `crear-cliente.html?id=${id}`;
}

/**
 * Elimina un cliente tras confirmación del usuario y recarga la lista.
 * @param {number|string} id - ID del cliente a eliminar.
 */
async function eliminarCliente(id) {
  const confirmar = confirm("¿Seguro que deseas eliminar este cliente?");
  if (!confirmar) return;

  try {
    const response = await fetch(`${API_URL_CLIENTES}/${id}`, {
      method: "DELETE"
    });

    const resultado = await response.json();

    if (!response.ok) {
      throw new Error(resultado.message || "No se pudo eliminar el cliente.");
    }

    alert("Cliente eliminado correctamente.");
    await cargarClientes(); // Refresca la tabla tras la eliminación
  } catch (error) {
    console.error("Error al eliminar cliente:", error);
    alert(error.message || "Ocurrió un error al eliminar el cliente.");
  }
}

/**
 * Función de utilidad para prevenir ataques XSS escapando caracteres especiales.
 * @param {string} texto - Cadena de texto a procesar.
 * @returns {string} Texto sanitizado para renderizado seguro en HTML.
 */
function escapeHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}