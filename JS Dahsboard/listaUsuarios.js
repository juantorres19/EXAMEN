// Listar Usuarios - Cargar, mostrar, editar y eliminar usuarios

const API_URL = 'http://localhost:3000/api';
let todosUsuarios = [];

// Cargar lista de usuarios al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('Página de listado de usuarios cargada');
    cargarUsuarios();
    
    // Funcionalidad de búsqueda
    const inputBusqueda = document.querySelector('input[placeholder="Buscar Usuario"]');
    if (inputBusqueda) {
        inputBusqueda.addEventListener('keyup', filtrarUsuarios);
    }
});

// ======================== UTILIDADES ========================

// Formatear fecha correctamente
function formatearFecha(fechaString) {
    if (!fechaString) {
        return 'N/A';
    }
    
    try {
        // Intentar parsear la fecha
        const fecha = new Date(fechaString);
        
        // Validar que sea una fecha válida
        if (isNaN(fecha.getTime())) {
            return 'N/A';
        }
        
        return fecha.toLocaleDateString('es-ES');
    } catch (error) {
        console.error('Error al formatear fecha:', error);
        return 'N/A';
    }
}

// ======================== CARGAR DATOS ========================

// Cargar usuarios desde API
async function cargarUsuarios() {
    try {
        console.log('Iniciando carga de usuarios...');
        console.log('URL: ' + API_URL + '/usuarios');
        
        const respuesta = await fetch(`${API_URL}/usuarios`);
        
        console.log('Respuesta recibida:', respuesta.status);
        
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        
        const usuarios = await respuesta.json();
        console.log('Usuarios cargados:', usuarios);
        console.log('Cantidad:', usuarios.length);
        mostrarUsuarios(usuarios);
    } catch (error) {
        console.error('Error completo:', error);
        mostrarError('Error al cargar los usuarios. Verifica que el backend esté corriendo en http://localhost:3000');
    }
}

// ======================== MOSTRAR DATOS ========================

// Mostrar usuarios en la tabla
function mostrarUsuarios(usuarios) {
    const tablaUsuarios = document.getElementById('tabla-usuarios');
    todosUsuarios = usuarios;
    
    tablaUsuarios.innerHTML = '';
    
    if (usuarios.length === 0) {
        tablaUsuarios.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay usuarios registrados</td></tr>';
        return;
    }
    
    usuarios.forEach((usuario, index) => {
        const fila = document.createElement('tr');
        const fecha = formatearFecha(usuario.fecha_creacion);
        
        fila.innerHTML = `
            <td>${usuario.id}</td>
            <td><strong>${usuario.usuario}</strong></td>
            <td>
                <span class="badge ${getBadgeRol(usuario.rol)}">
                    ${usuario.rol}
                </span>
            </td>
            <td>${fecha}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="abrirEditarUsuario(${usuario.id}, '${usuario.usuario}', '${usuario.rol}')" title="Editar">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${usuario.id}, '${usuario.usuario}')" title="Eliminar">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        tablaUsuarios.appendChild(fila);
    });
}

// Obtener clase de badge según rol
function getBadgeRol(rol) {
    const roles = {
        'administrador': 'badge-danger',
        'vendedor': 'badge-primary',
        'cajero': 'badge-success'
    };
    return roles[rol.toLowerCase()] || 'badge-secondary';
}

// ======================== EDITAR USUARIO ========================

// Abrir modal para editar usuario
function abrirEditarUsuario(id, usuario, rol) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'editarUsuarioModal';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Editar Usuario: ${usuario}</h5>
                    <button type="button" class="close" data-dismiss="modal">
                        <span>&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="formulario-editar-usuario">
                        <div class="form-outline mb-4">
                            <select id="rol-editar" class="form-control" required>
                                <option value="administrador" ${rol === 'administrador' ? 'selected' : ''}>Administrador</option>
                                <option value="vendedor" ${rol === 'vendedor' ? 'selected' : ''}>Vendedor</option>
                                <option value="cajero" ${rol === 'cajero' ? 'selected' : ''}>Cajero</option>
                            </select>
                            <label class="form-label" for="rol-editar">Rol</label>
                        </div>
                        
                        <div class="form-outline mb-4">
                            <input type="password" id="contrasena-editar" class="form-control" placeholder="Dejar en blanco para no cambiar" />
                            <label class="form-label" for="contrasena-editar">Nueva Contraseña (opcional)</label>
                            <small class="text-muted">Mínimo 6 caracteres</small>
                        </div>
                        
                        <div class="form-outline mb-4">
                            <input type="password" id="confirmar-contrasena-editar" class="form-control" placeholder="Confirmar nueva contraseña" />
                            <label class="form-label" for="confirmar-contrasena-editar">Confirmar Contraseña</label>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancelar</button>
                    <button type="button" class="btn btn-primary" onclick="guardarCambiosUsuario(${id}, this)">Guardar Cambios</button>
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

// Guardar cambios del usuario
async function guardarCambiosUsuario(id, boton) {
    const nuevoRol = document.getElementById('rol-editar').value;
    const nuevaContrasena = document.getElementById('contrasena-editar').value;
    const confirmarContrasena = document.getElementById('confirmar-contrasena-editar').value;
    
    // Validar contraseñas si se proporcionan
    if (nuevaContrasena || confirmarContrasena) {
        if (nuevaContrasena.length < 6) {
            alert('La contraseña debe tener mínimo 6 caracteres');
            return;
        }
        
        if (nuevaContrasena !== confirmarContrasena) {
            alert('Las contraseñas no coinciden');
            return;
        }
    }
    
    const datosActualizacion = {
        rol: nuevoRol
    };
    
    // Solo agregar contraseña si se proporcionó
    if (nuevaContrasena) {
        datosActualizacion.contrasena = nuevaContrasena;
    }
    
    try {
        console.log('Actualizando usuario:', datosActualizacion);
        
        const respuesta = await fetch(`${API_URL}/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosActualizacion)
        });
        
        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.message || 'Error al actualizar usuario');
        }
        
        const modalElement = document.getElementById('editarUsuarioModal');
        $(modalElement).modal('hide');
        
        alert('✓ Usuario actualizado correctamente');
        cargarUsuarios();
    } catch (error) {
        console.error('Error:', error);
        alert('Error al actualizar el usuario: ' + error.message);
    }
}

// ======================== ELIMINAR USUARIO ========================

// Eliminar usuario
function eliminarUsuario(id, usuario) {
    if (confirm(`¿Estás seguro de que deseas eliminar al usuario "${usuario}"?`)) {
        eliminarUsuarioAPI(id);
    }
}

// Hacer solicitud de eliminación
async function eliminarUsuarioAPI(id) {
    try {
        console.log(`Eliminando usuario ${id}...`);
        
        const respuesta = await fetch(`${API_URL}/usuarios/${id}`, {
            method: 'DELETE'
        });
        
        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.message || 'Error al eliminar usuario');
        }
        
        alert('✓ Usuario eliminado correctamente');
        cargarUsuarios();
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar el usuario: ' + error.message);
    }
}

// ======================== BÚSQUEDA Y FILTRADO ========================

// Filtrar usuarios en la tabla
function filtrarUsuarios(e) {
    const textoBusqueda = e.target.value.toLowerCase();
    
    if (!textoBusqueda.trim()) {
        mostrarUsuarios(todosUsuarios);
        return;
    }
    
    const usuariosFiltrados = todosUsuarios.filter(usuario => {
        return (
            usuario.id.toString().includes(textoBusqueda) ||
            usuario.usuario.toLowerCase().includes(textoBusqueda) ||
            usuario.rol.toLowerCase().includes(textoBusqueda)
        );
    });
    
    mostrarUsuarios(usuariosFiltrados);
}

// ======================== MANEJO DE ERRORES ========================

// Mostrar error en la tabla
function mostrarError(mensaje) {
    const tablaUsuarios = document.getElementById('tabla-usuarios');
    tablaUsuarios.innerHTML = `<tr><td colspan="5" class="text-center"><div class="alert alert-danger mb-0">${mensaje}</div></td></tr>`;
}
