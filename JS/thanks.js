document.addEventListener("DOMContentLoaded", () => {
  mostrarResumenPedido();
  limpiarCarrito();
});

function mostrarResumenPedido() {
  const pedidoNumero = document.getElementById("pedido-numero");
  const ultimoPedidoGuardado = localStorage.getItem("ultimoPedido");

  if (!pedidoNumero) return;

  if (!ultimoPedidoGuardado) {
    pedidoNumero.textContent = "No disponible";
    return;
  }

  try {
    const ultimoPedido = JSON.parse(ultimoPedidoGuardado);

    if (ultimoPedido && ultimoPedido.id_pedido) {
      pedidoNumero.textContent = `#${ultimoPedido.id_pedido}`;
    } else {
      pedidoNumero.textContent = "No disponible";
    }
  } catch (error) {
    console.error("Error al leer el último pedido:", error);
    pedidoNumero.textContent = "No disponible";
  }
}

function limpiarCarrito() {
  localStorage.removeItem("carritoBurger");
}