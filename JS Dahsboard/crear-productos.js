/**
 * URL base para el consumo de la API de productos.
 */
const API_BASE_URL = "http://localhost:3000/api/productos";

/**
 * Escucha la carga completa del documento para iniciar la lógica del formulario.
 */
document.addEventListener("DOMContentLoaded", () => {
  inicializarFormularioProducto();
});

/**
 * Función principal que configura el formulario, gestiona el modo (Crear/Actualizar)
 * y maneja el evento de envío (submit).
 */
async function inicializarFormularioProducto() {
  const form = document.getElementById("form-producto");
  const titulo = document.getElementById("titulo-form-producto");
  const mensaje = document.getElementById("mensaje-producto");

  // Validación de existencia del formulario en el DOM
  if (!form) return;

  // Analiza los parámetros de la URL para detectar si hay un ID de producto
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  // Configuración de la interfaz según si es edición o creación
  if (id) {
    if (titulo) titulo.textContent = "Actualizar Producto";
    await cargarProducto(id); // Carga los datos del producto existente
  } else {
    if (titulo) titulo.textContent = "Crear Producto";
  }

  /**
   * Manejador del evento submit para procesar la persistencia de datos.
   */
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // Evita que la página se recargue

    limpiarMensaje(); // Restablece el estado de las alertas visuales

    const data = obtenerDatosFormulario(); // Captura los valores de los inputs

    // Validación de reglas de negocio en el cliente
    const errores = validarProducto(data);
    if (errores.length > 0) {
      mostrarMensaje(errores.join(" "), "error");
      return;
    }

    try {
      let response;

      // Determina si debe realizar una actualización (PUT) o una creación (POST)
      if (id) {
        response = await fetch(`${API_BASE_URL}/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(data)
        });
      } else {
        response = await fetch(API_BASE_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(data)
        });
      }

      const resultado = await response.json();

      // Manejo de errores devueltos por el servidor
      if (!response.ok) {
        throw new Error(resultado.message || "No se pudo guardar el producto.");
      }

      // Notificación de éxito al usuario
      mostrarMensaje(
        id ? "Producto actualizado con éxito." : "Producto creado con éxito.",
        "exito"
      );

      // Si es un producto nuevo, limpia los campos del formulario
      if (!id) {
        form.reset();
      }

    } catch (error) {
      console.error("Error al guardar producto:", error);
      mostrarMensaje(error.message || "Ocurrió un error al guardar el producto.", "error");
    }
  });

  /**
   * Borra el texto y las clases de estilo del contenedor de mensajes.
   */
  function limpiarMensaje() {
    if (mensaje) {
      mensaje.textContent = "";
      mensaje.className = "";
    }
  }
}

/**
 * Obtiene la información de un producto específico por ID y rellena los campos del formulario.
 * @param {string} id - Identificador del producto.
 */
async function cargarProducto(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}`);

    if (!response.ok) {
      throw new Error(`No se pudo cargar el producto. HTTP ${response.status}`);
    }

    const producto = await response.json();

    // Asignación de valores a los elementos del formulario (nullish coalescing para evitar campos vacíos)
    document.getElementById("nombre").value = producto.nombre ?? "";
    document.getElementById("descripcion").value = producto.descripcion ?? "";
    document.getElementById("precio").value = producto.precio ?? "";
    document.getElementById("stock").value = producto.stock ?? "";
    document.getElementById("imagen").value = producto.imagen ?? "";

  } catch (error) {
    console.error("Error al cargar producto:", error);
    mostrarMensaje("No se pudo cargar la información del producto.", "error");
  }
}

/**
 * Captura y formatea los valores ingresados en el formulario.
 * @returns {Object} Objeto con los datos del producto procesados.
 */
function obtenerDatosFormulario() {
  return {
    nombre: document.getElementById("nombre").value.trim(),
    descripcion: document.getElementById("descripcion").value.trim(),
    precio: Number(document.getElementById("precio").value),
    stock: Number(document.getElementById("stock").value),
    imagen: document.getElementById("imagen").value.trim()
  };
}

/**
 * Valida los datos del producto antes del envío.
 * @param {Object} data - Objeto con los datos del producto.
 * @returns {Array} Array con los mensajes de error encontrados.
 */
function validarProducto(data) {
  const errores = [];

  // Validación de campo obligatorio
  if (!data.nombre) {
    errores.push("El nombre es obligatorio.");
  }

  // Validación de precio positivo
  if (Number.isNaN(data.precio) || data.precio <= 0) {
    errores.push("El precio debe ser mayor que 0.");
  }

  // Validación de stock como entero no negativo
  if (!Number.isInteger(data.stock) || data.stock < 0) {
    errores.push("El stock debe ser un número entero mayor o igual a 0.");
  }

  return errores;
}

/**
 * Renderiza mensajes de feedback en la interfaz.
 * @param {string} texto - El mensaje a mostrar.
 * @param {string} tipo - El tipo de mensaje ('exito' o 'error').
 */
function mostrarMensaje(texto, tipo) {
  const mensaje = document.getElementById("mensaje-producto");
  if (!mensaje) return;

  mensaje.textContent = texto;
  // Asigna clases CSS específicas según el resultado de la operación
  mensaje.className = tipo === "exito" ? "mensaje-exito" : "mensaje-error";
}