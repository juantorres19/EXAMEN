//cargar pedidos desde la API

const API_URL = 'http://localhost:3000/api';
let todosPedidos = [];

// Cargar lista de pedidos al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('Página de listado de pedidos cargada');
    cargarPedidos();
    
    // Funcionalidad de búsqueda
    const inputBusqueda = document.querySelector('input[placeholder="Buscar Pedido"]');
    if (inputBusqueda) {
        inputBusqueda.addEventListener('keyup', filtrarPedidos);
    }
});

        // Función para cargar pedidos desde API
        async function cargarPedidos() {
            try {
                console.log('Iniciando carga de pedidos...');
                console.log('URL: ' + API_URL + '/pedidos');
                
                const respuesta = await fetch(`${API_URL}/pedidos`);
                
                console.log('Respuesta recibida:', respuesta.status);
                
                if (!respuesta.ok) {
                    throw new Error(`Error HTTP: ${respuesta.status}`);
                }
                
                const pedidos = await respuesta.json();
                console.log('Pedidos cargados:', pedidos.length);
                mostrarPedidos(pedidos);
            } catch (error) {
                console.error('Error al cargar pedidos:', error);
                mostrarError('Error al cargar los pedidos. ¿Está corriendo el backend en http://localhost:3000?');
            }
        }

        // Función para mostrar pedidos en la tabla
        function mostrarPedidos(pedidos) {
            const tablaPedidos = document.getElementById('tabla-pedidos');
            todosPedidos = pedidos; // Guardar para filtrado
            
            // Limpiar tabla
            tablaPedidos.innerHTML = '';
            
            if (pedidos.length === 0) {
                tablaPedidos.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay pedidos registrados</td></tr>';
                return;
            }
            
            pedidos.forEach((pedido, index) => {
                const fila = document.createElement('tr');
                const fecha = new Date(pedido.fecha).toLocaleDateString('es-ES');
                
                // Calcular total si no viene en la respuesta
                let total = pedido.total;
                if (total === undefined || total === null || isNaN(total)) {
                    // Si no hay total, intentar calcular
                    total = (pedido.subtotal || 0) - (pedido.descuento || 0) + (pedido.aumento || 0);
                }
                
                // Asegurar que total sea un número válido
                if (isNaN(total) || total === undefined || total === null) {
                    total = 0;
                }
                
                fila.innerHTML = `
                    <td>${pedido.id}</td>
                    <td>${pedido.nombre} ${pedido.apellido}</td>
                    <td>${pedido.email}</td>
                    <td>${fecha}</td>
                    <td>$${parseFloat(total).toFixed(2)}</td>
                    <td>
                        <span class="badge ${getBadgeEstado(pedido.estado)}">
                            ${pedido.estado}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="verDetalles(${pedido.id})" title="Ver detalles">
                            <i class="fas fa-eye"></i> Ver
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="abrirCambiarEstado(${pedido.id}, '${pedido.estado}')" title="Cambiar estado">
                            <i class="fas fa-edit"></i> Estado
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarPedido(${pedido.id})" title="Eliminar">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>
                `;
                
                tablaPedidos.appendChild(fila);
            });
        }

        // Función para obtener clase de badge según estado
        function getBadgeEstado(estado) {
            const estados = {
                'pendiente': 'badge-warning',
                'procesando': 'badge-info',
                'completado': 'badge-success',
                'cancelado': 'badge-danger'
            };
            return estados[estado.toLowerCase()] || 'badge-secondary';
        }

        // Función para ver detalles del pedido
        async function verDetalles(id) {
            try {
                const respuesta = await fetch(`${API_URL}/pedidos/${id}`);
                
                if (!respuesta.ok) {
                    throw new Error('Error al obtener detalles');
                }
                
                const pedido = await respuesta.json();
                mostrarDetallesPedido(pedido);
            } catch (error) {
                console.error('Error:', error);
                alert('Error al obtener los detalles del pedido');
            }
        }

        // Función para mostrar modal con detalles
        function mostrarDetallesPedido(pedido) {
            // Calcular total si no viene
            let total = pedido.total;
            if (!total || isNaN(total)) {
                const subtotal = (pedido.detalles || []).reduce((sum, dp) => sum + (dp.precio * dp.cantidad), 0);
                total = subtotal - (pedido.descuento || 0) + (pedido.aumento || 0);
            }
            
            let detallesHTML = `
                <h5>Pedido #${pedido.id}</h5>
                <p><strong>Cliente:</strong> ${pedido.nombre} ${pedido.apellido}</p>
                <p><strong>Email:</strong> ${pedido.email}</p>
                <p><strong>Fecha:</strong> ${new Date(pedido.fecha).toLocaleDateString('es-ES')}</p>
                <p><strong>Método de Pago:</strong> ${pedido.metodo_pago || 'N/A'}</p>
                <p><strong>Estado:</strong> <span class="badge badge-secondary">${pedido.estado}</span></p>
                <hr>
                <h6>Detalles del Pedido:</h6>
                <table class="table table-sm">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Cantidad</th>
                            <th>Precio</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            let subtotalProductos = 0;
            if (pedido.detalles && pedido.detalles.length > 0) {
                pedido.detalles.forEach(detalle => {
                    const subtotal = detalle.precio * detalle.cantidad;
                    subtotalProductos += subtotal;
                    detallesHTML += `
                        <tr>
                            <td>${detalle.producto_nombre}</td>
                            <td>${detalle.cantidad}</td>
                            <td>$${parseFloat(detalle.precio).toFixed(2)}</td>
                            <td>$${subtotal.toFixed(2)}</td>
                        </tr>
                    `;
                });
            }
            
            detallesHTML += `
                    </tbody>
                </table>
                <hr>
                <div class="row">
                    <div class="col-6">
                        <p><strong>Subtotal:</strong> $${subtotalProductos.toFixed(2)}</p>
                        <p><strong>Descuento:</strong> -$${(pedido.descuento || 0).toFixed(2)}</p>
                        <p><strong>Aumento/Envío:</strong> +$${(pedido.aumento || 0).toFixed(2)}</p>
                    </div>
                    <div class="col-6">
                        <h5><strong>Total a Pagar:</strong> <span class="text-primary">$${total.toFixed(2)}</span></h5>
                    </div>
                </div>
            `;
            
            // Crear y mostrar modal
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.innerHTML = `
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Detalles del Pedido</h5>
                            <button type="button" class="close" data-dismiss="modal">
                                <span>&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">
                            ${detallesHTML}
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            $(modal).modal('show');
            $(modal).on('hidden.bs.modal', () => modal.remove());
        }

        // Función para abrir modal de cambiar estado del pedido
        async function abrirCambiarEstado(id, estadoActual) {
            const estados = ['pendiente', 'procesando', 'completado', 'cancelado'];
            const estadosDisponibles = estados.filter(e => e !== estadoActual.toLowerCase());
            
            let opcionesHTML = '<select id="nuevoEstado" class="form-control mb-3">';
            estadosDisponibles.forEach(estado => {
                opcionesHTML += `<option value="${estado}">${estado.charAt(0).toUpperCase() + estado.slice(1)}</option>`;
            });
            opcionesHTML += '</select>';
            
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.id = 'cambiarEstadoModal';
            modal.innerHTML = `
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Cambiar Estado del Pedido #${id}</h5>
                            <button type="button" class="close" data-dismiss="modal">
                                <span>&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">
                            <p><strong>Estado Actual:</strong> <span class="badge badge-secondary">${estadoActual}</span></p>
                            <label><strong>Nuevo Estado:</strong></label>
                            ${opcionesHTML}
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="guardarEstado(${id}, document.getElementById('nuevoEstado').value, this)">Guardar Cambios</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            $(modal).modal('show');
            $(modal).on('hidden.bs.modal', function() {
                modal.remove();
            });
        }

        // Función para guardar nuevo estado
        async function guardarEstado(id, nuevoEstado, botton) {
            if (!nuevoEstado) {
                alert('Selecciona un nuevo estado');
                return;
            }
            
            try {
                console.log(`Actualizando estado del pedido ${id} a ${nuevoEstado}`);
                
                const respuesta = await fetch(`${API_URL}/pedidos/${id}/estado`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ estado: nuevoEstado })
                });
                
                if (!respuesta.ok) {
                    const error = await respuesta.json();
                    throw new Error(error.message || 'Error al actualizar estado');
                }
                
                const modalElement = document.getElementById('cambiarEstadoModal');
                $(modalElement).modal('hide');
                
                alert('✓ Estado actualizado correctamente');
                cargarPedidos();
            } catch (error) {
                console.error('Error:', error);
                alert('Error al cambiar el estado del pedido: ' + error.message);
            }
        }

        // Función para eliminar pedido
        function eliminarPedido(id) {
            if (confirm('¿Estás seguro de que deseas eliminar este pedido?')) {
                eliminarPedidoAPI(id);
            }
        }

        // Función para hacer la solicitud de eliminación
        async function eliminarPedidoAPI(id) {
            try {
                const respuesta = await fetch(`${API_URL}/pedidos/${id}`, {
                    method: 'DELETE'
                });
                
                if (!respuesta.ok) {
                    throw new Error('Error al eliminar');
                }
                
                alert('Pedido eliminado correctamente');
                cargarPedidos();
            } catch (error) {
                console.error('Error:', error);
                alert('Error al eliminar el pedido');
            }
        }

        // Función para filtrar pedidos en la tabla
        function filtrarPedidos(e) {
            const textoBusqueda = e.target.value.toLowerCase();
            
            if (!textoBusqueda.trim()) {
                mostrarPedidos(todosPedidos);
                return;
            }
            
            const pedidosFiltrados = todosPedidos.filter(pedido => {
                return (
                    pedido.id.toString().includes(textoBusqueda) ||
                    pedido.nombre.toLowerCase().includes(textoBusqueda) ||
                    pedido.apellido.toLowerCase().includes(textoBusqueda) ||
                    pedido.email.toLowerCase().includes(textoBusqueda) ||
                    pedido.estado.toLowerCase().includes(textoBusqueda)
                );
            });
            
            mostrarPedidos(pedidosFiltrados);
        }

        // Función para mostrar mensajes de error
        function mostrarError(mensaje) {
            const tablaPedidos = document.getElementById('tabla-pedidos');
            tablaPedidos.innerHTML = `<tr><td colspan="7" class="text-center"><div class="alert alert-danger mb-0">${mensaje}</div></td></tr>`;
        }