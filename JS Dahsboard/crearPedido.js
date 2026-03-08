// Crear Pedido - Gestión de carrito y creación de pedidos

const API_URL = 'http://localhost:3000/api';
let carrito = [];
let productosDisponibles = [];

// Cargar datos al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('Página de crear pedido cargada');
    cargarClientes();
    cargarProductos();
    
    // Envío del formulario
    document.getElementById('formulario-pedido').addEventListener('submit', (e) => {
        e.preventDefault();
        crearPedido();
    });
});

// ======================== CARGAR DATOS ========================

// Cargar clientes en el select
async function cargarClientes() {
    try {
        const respuesta = await fetch(`${API_URL}/clientes`);
        if (!respuesta.ok) throw new Error('Error al cargar clientes');
        
        const clientes = await respuesta.json();
        const selectClientes = document.getElementById('id_cliente');
        
        clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id_cliente;
            option.textContent = `${cliente.nombre} ${cliente.apellido}`;
            selectClientes.appendChild(option);
        });
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar los clientes');
    }
}

// Cargar productos en el select
async function cargarProductos() {
    try {
        const respuesta = await fetch(`${API_URL}/productos`);
        if (!respuesta.ok) throw new Error('Error al cargar productos');
        
        productosDisponibles = await respuesta.json();
        const selectProductos = document.getElementById('id_producto');
        
        productosDisponibles.forEach(producto => {
            const option = document.createElement('option');
            option.value = producto.id;
            option.textContent = `${producto.nombre} - $${parseFloat(producto.precio).toFixed(2)}`;
            option.dataset.precio = producto.precio;
            selectProductos.appendChild(option);
        });
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar los productos');
    }
}

// ======================== GESTIÓN DEL CARRITO ========================

// Agregar producto al carrito
function agregarProducto() {
    const selectProducto = document.getElementById('id_producto');
    const cantidadInput = document.getElementById('cantidad_producto');
    
    if (selectProducto.value === '' || selectProducto.value === null) {
        alert('Selecciona un producto');
        return;
    }
    
    const cantidad = parseInt(cantidadInput.value);
    if (cantidad <= 0) {
        alert('La cantidad debe ser mayor a 0');
        return;
    }
    
    const productoId = parseInt(selectProducto.value);
    const producto = productosDisponibles.find(p => p.id === productoId);
    
    if (!producto) {
        alert('Producto no encontrado');
        return;
    }
    
    // Verificar si el producto ya está en el carrito
    const productoExistente = carrito.find(item => item.id_producto === productoId);
    
    if (productoExistente) {
        productoExistente.cantidad += cantidad;
    } else {
        carrito.push({
            id_producto: productoId,
            nombre: producto.nombre,
            precio: parseFloat(producto.precio),
            cantidad: cantidad
        });
    }
    
    console.log('Carrito actualizado:', carrito);
    mostrarCarrito();
    calcularTotal();
    
    // Limpiar selects
    selectProducto.value = '';
    cantidadInput.value = '1';
}

// Mostrar productos en la tabla del carrito
function mostrarCarrito() {
    const tbody = document.getElementById('carrito-items');
    tbody.innerHTML = '';
    
    if (carrito.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay productos agregados</td></tr>';
        return;
    }
    
    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${item.nombre}</td>
            <td>$${item.precio.toFixed(2)}</td>
            <td>
                <input type="number" min="1" value="${item.cantidad}" 
                       onchange="actualizarCantidad(${index}, this.value)" class="form-control" style="width: 80px;">
            </td>
            <td>$${subtotal.toFixed(2)}</td>
            <td>
                <button type="button" class="btn btn-sm btn-danger" onclick="eliminarDelCarrito(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

// Actualizar cantidad de producto
function actualizarCantidad(index, nuevaCantidad) {
    const cantidad = parseInt(nuevaCantidad);
    
    if (cantidad <= 0) {
        eliminarDelCarrito(index);
        return;
    }
    
    carrito[index].cantidad = cantidad;
    mostrarCarrito();
    calcularTotal();
}

// Eliminar producto del carrito
function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    mostrarCarrito();
    calcularTotal();
}

// ======================== CÁLCULOS ========================

// Calcular domicilio automáticamente
function calcularDomicilio(subtotal) {
    const LIMITE_DOMICILIO_GRATIS = 50000;
    const COSTO_DOMICILIO = 8000;
    
    if (subtotal > LIMITE_DOMICILIO_GRATIS) {
        return 0; // Domicilio gratis
    } else {
        return COSTO_DOMICILIO; // Costo del domicilio
    }
}

// Calcular total del pedido
function calcularTotal() {
    if (carrito.length === 0) {
        document.getElementById('total-pedido').textContent = '$0.00';
        document.getElementById('aumento').value = '0';
        return;
    }
    
    const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const descuento = parseFloat(document.getElementById('descuento').value) || 0;
    
    // Calcular domicilio automáticamente
    const aumento = calcularDomicilio(subtotal);
    document.getElementById('aumento').value = aumento.toFixed(2);
    
    const total = subtotal - descuento + aumento;
    
    // Mostrar desglose en consola
    console.log(`Subtotal: $${subtotal.toFixed(2)} | Descuento: -$${descuento.toFixed(2)} | Domicilio: +$${aumento.toFixed(2)} | Total: $${Math.max(total, 0).toFixed(2)}`);
    
    document.getElementById('total-pedido').textContent = `$${Math.max(total, 0).toFixed(2)}`;
}

// ======================== CREAR PEDIDO ========================

// Crear pedido en el backend
async function crearPedido() {
    // Validar datos
    const idCliente = document.getElementById('id_cliente').value;
    const metodoPago = document.getElementById('metodo_pago').value;
    const descuento = parseFloat(document.getElementById('descuento').value) || 0;
    const aumento = parseFloat(document.getElementById('aumento').value) || 0; // Valor calculado automáticamente
    
    if (!idCliente) {
        alert('Selecciona un cliente');
        return;
    }
    
    if (!metodoPago) {
        alert('Selecciona un método de pago');
        return;
    }
    
    if (carrito.length === 0) {
        alert('Agregar al menos un producto al carrito');
        return;
    }
    
    // Calcular el subtotal para validar
    const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    
    // Preparar datos del pedido
    const datosPedido = {
        id_cliente: parseInt(idCliente),
        metodo_pago: metodoPago,
        descuento: descuento,
        aumento: aumento,
        productos: carrito.map(item => ({
            id_producto: item.id_producto,
            cantidad: item.cantidad,
            precio: item.precio
        }))
    };
    
    console.log('Enviando pedido:', datosPedido);
    console.log(`Resumen: Subtotal $${subtotal.toFixed(2)} | Descuento $${descuento.toFixed(2)} | Domicilio $${aumento.toFixed(2)} | Total $${(subtotal - descuento + aumento).toFixed(2)}`);
    
    try {
        const respuesta = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosPedido)
        });
        
        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.message || 'Error al crear el pedido');
        }
        
        const resultado = await respuesta.json();
        alert(`Pedido creado exitosamente - ID: ${resultado.id || resultado.insertId}`);
        
        // Resetear formulario
        limpiarFormulario();
        setTimeout(() => {
            window.location.href = 'listado-pedidos.html';
        }, 1500);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al crear el pedido: ' + error.message);
    }
}

// Limpiar formulario
function limpiarFormulario() {
    document.getElementById('formulario-pedido').reset();
    carrito = [];
    mostrarCarrito();
    calcularTotal();
    document.getElementById('id_cliente').value = '';
    document.getElementById('metodo_pago').value = '';
}
