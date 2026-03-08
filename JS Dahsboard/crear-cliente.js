/**
 * Configuración de la URL base para la API de clientes.
 * Se asume que el backend corre en el puerto 3000.
 */
const API_URL_CLIENTES = "http://localhost:3000/api/clientes";

/**
 * Evento principal: Se ejecuta cuando el DOM está totalmente cargado.
 * Sirve como punto de entrada para inicializar la lógica del formulario.
 */
document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.getElementById("formulario-cliente");

  // Verificación de seguridad para evitar errores si el script se carga en una página sin el form.
  if (!formulario) {
    console.error('No se encontró el formulario con id="formulario-cliente"');
    return;
  }

  inicializarFormularioCliente(formulario);
});

/**
 * Configura el comportamiento del formulario (Modo Creación vs. Modo Edición).
 * @param {HTMLElement} formulario - El elemento del formulario capturado del DOM.
 */
function inicializarFormularioCliente(formulario) {
  const titulo = document.getElementById("titulo-form-cliente");
  const botonGuardar = document.getElementById("btn-guardar-cliente");
  
  // Extrae el ID de la URL (ej: formulario.html?id=123)
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  // Si existe un ID, configuramos la interfaz para actualizar un cliente existente
  if (id) {
    if (titulo) titulo.textContent = "Actualizar Cliente";
    if (botonGuardar) botonGuardar.textContent = "Actualizar Cliente";
    cargarCliente(id); // Petición GET para rellenar los campos
  }

  /**
   * Manejador del evento de envío del formulario.
   */
  formulario.addEventListener("submit", async (e) => {
    e.preventDefault(); // Evita la recarga de la página

    const cliente = obtenerDatosCliente(); // Captura valores de los inputs
    const errores = validarCliente(cliente); // Valida campos obligatorios y formato

    if (errores.length > 0) {
      mostrarMensajeCliente(errores.join(" "), "error");
      return;
    }

    try {
      /**
       * Petición Fetch dinámica:
       * - Si hay ID: usa método PUT y añade el ID a la URL.
       * - Si no hay ID: usa método POST a la URL base.
       */
      const response = await fetch(id ? `${API_URL_CLIENTES}/${id}` : API_URL_CLIENTES, {
        method: id ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(cliente)
      });

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(resultado.message || "No se pudo guardar el cliente.");
      }

      // Feedback de éxito al usuario
      mostrarMensajeCliente(
        id ? "Cliente actualizado correctamente." : "Cliente creado correctamente.",
        "exito"
      );

      // Si es un nuevo registro, limpiamos el formulario tras guardar
      if (!id) {
        formulario.reset();
      }

    } catch (error) {
      console.error("Error al guardar cliente:", error);
      mostrarMensajeCliente(error.message || "Ocurrió un error al guardar el cliente.", "error");
    }
  });
}

/**
 * Recopila y limpia (trim) los valores de los inputs del formulario.
 * @returns {Object} Objeto con la estructura de datos del cliente.
 */
function obtenerDatosCliente() {
  return {
    nombre: document.getElementById("nombre-cli")?.value.trim() || "",
    apellido: document.getElementById("apellido-cli")?.value.trim() || "",
    email: document.getElementById("email-cli")?.value.trim() || "",
    celular: document.getElementById("celular-cli")?.value.trim() || "",
    direccion: document.getElementById("direccion-cli")?.value.trim() || "",
    direccion2: document.getElementById("direccion2-cli")?.value.trim() || "",
    descripcion: document.getElementById("descripcion-cli")?.value.trim() || ""
  };
}

/**
 * Realiza validaciones de lado del cliente antes del envío.
 * @param {Object} cliente - El objeto cliente a validar.
 * @returns {Array} Lista de strings con los mensajes de error.
 */
function validarCliente(cliente) {
  const errores = [];

  // Verificación de campos requeridos
  if (!cliente.nombre) errores.push("El nombre es obligatorio.");
  if (!cliente.apellido) errores.push("El apellido es obligatorio.");
  if (!cliente.email) errores.push("El email es obligatorio.");
  if (!cliente.celular) errores.push("El celular es obligatorio.");
  if (!cliente.direccion) errores.push("La dirección es obligatoria.");

  // Validación de formato de correo mediante expresión regular
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (cliente.email && !regexEmail.test(cliente.email)) {
    errores.push("Debes ingresar un email válido.");
  }

  return errores;
}

/**
 * Obtiene los datos de un cliente específico desde la API y rellena el formulario.
 * @param {string} id - El identificador único del cliente.
 */
async function cargarCliente(id) {
  try {
    const response = await fetch(`${API_URL_CLIENTES}/${id}`);

    if (!response.ok) {
      throw new Error("No se pudo cargar el cliente.");
    }

    const cliente = await response.json();

    // Mapeo de los datos recibidos hacia los elementos del DOM
    const campos = {
      "nombre-cli": cliente.nombre,
      "apellido-cli": cliente.apellido,
      "email-cli": cliente.email,
      "celular-cli": cliente.celular,
      "direccion-cli": cliente.direccion,
      "direccion2-cli": cliente.direccion2,
      "descripcion-cli": cliente.descripcion
    };

    // Asignación de valores asegurando que no se asigne 'undefined' o 'null'
    for (const [idElemento, valor] of Object.entries(campos)) {
      const el = document.getElementById(idElemento);
      if (el) el.value = valor ?? "";
    }

  } catch (error) {
    console.error("Error al cargar cliente:", error);
    mostrarMensajeCliente("No se pudo cargar la información del cliente.", "error");
  }
}

/**
 * Gestiona la visualización de alertas en la interfaz.
 * @param {string} texto - Mensaje a mostrar.
 * @param {string} tipo - 'exito' para verde, cualquier otro para rojo.
 */
function mostrarMensajeCliente(texto, tipo) {
  const mensaje = document.getElementById("mensaje-cliente");
  if (!mensaje) return;

  mensaje.textContent = texto;
  // Utiliza clases estándar de Bootstrap (alert-success / alert-danger)
  mensaje.className = tipo === "exito" ? "alert alert-success" : "alert alert-danger";
}