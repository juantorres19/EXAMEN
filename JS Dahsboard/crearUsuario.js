// Crear Usuario - Validación y creación de nuevos usuarios

const API_URL = 'http://localhost:3000/api';

// Cargar datos al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('Página de crear usuario cargada');
    
    // Envío del formulario
    document.getElementById('formulario-usuario').addEventListener('submit', (e) => {
        e.preventDefault();
        crearUsuario();
    });
    
    // Validación en tiempo real de contraseñas
    const contrasenaInput = document.getElementById('contrasena');
    const confirmarInput = document.getElementById('confirmar_contrasena');
    
    if (contrasenaInput && confirmarInput) {
        contrasenaInput.addEventListener('input', validarContrasena);
        confirmarInput.addEventListener('input', validarContrasena);
    }
});

// ======================== VALIDACIONES ========================

// Validar contraseña en tiempo real
function validarContrasena() {
    const contrasena = document.getElementById('contrasena').value;
    const confirmar = document.getElementById('confirmar_contrasena').value;
    
    // Validar longitud de contraseña
    const inputContrasena = document.getElementById('contrasena');
    const mensajeContrasena = document.getElementById('mensaje-contrasena');
    
    if (contrasena && contrasena.length < 6) {
        inputContrasena.classList.add('is-invalid');
        if (mensajeContrasena) mensajeContrasena.style.display = 'block';
    } else if (contrasena) {
        inputContrasena.classList.remove('is-invalid');
        if (mensajeContrasena) mensajeContrasena.style.display = 'none';
    }
    
    // Validar coincidencia
    const inputConfirmar = document.getElementById('confirmar_contrasena');
    const mensajeConfirmar = document.getElementById('mensaje-confirmar');
    
    if (confirmar && contrasena && contrasena !== confirmar) {
        inputConfirmar.classList.add('is-invalid');
        if (mensajeConfirmar) mensajeConfirmar.style.display = 'block';
    } else if (confirmar && (!contrasena || contrasena === confirmar)) {
        inputConfirmar.classList.remove('is-invalid');
        if (mensajeConfirmar) mensajeConfirmar.style.display = 'none';
    }
}

// Validar datos del formulario
function validarFormulario(rol, usuario, contrasena, confirmarContrasena) {
    // Validar rol
    if (!rol) {
        alert('Selecciona un rol');
        return false;
    }
    
    // Validar usuario
    if (!usuario || usuario.trim().length === 0) {
        alert('Ingresa un nombre de usuario');
        return false;
    }
    
    if (usuario.length < 3) {
        alert('El usuario debe tener al menos 3 caracteres');
        return false;
    }
    
    // Validar contraseña
    if (!contrasena) {
        alert('Ingresa una contraseña');
        return false;
    }
    
    if (contrasena.length < 6) {
        alert('La contraseña debe tener mínimo 6 caracteres');
        return false;
    }
    
    // Validar confirmación
    if (!confirmarContrasena) {
        alert('Confirma la contraseña');
        return false;
    }
    
    if (contrasena !== confirmarContrasena) {
        alert('Las contraseñas no coinciden');
        return false;
    }
    
    return true;
}

// ======================== CREAR USUARIO ========================

// Crear nuevo usuario
async function crearUsuario() {
    // Obtener datos del formulario
    const rol = document.getElementById('rol').value;
    const usuario = document.getElementById('usuario').value;
    const contrasena = document.getElementById('contrasena').value;
    const confirmarContrasena = document.getElementById('confirmar_contrasena').value;
    
    // Validar datos
    if (!validarFormulario(rol, usuario, contrasena, confirmarContrasena)) {
        return;
    }
    
    // Preparar datos del usuario
    const datosUsuario = {
        usuario: usuario,
        contrasena: contrasena,
        rol: rol
    };
    
    console.log('Enviando usuario:', datosUsuario);
    
    try {
        const respuesta = await fetch(`${API_URL}/usuarios`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosUsuario)
        });
        
        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.message || 'Error al crear el usuario');
        }
        
        const resultado = await respuesta.json();
        alert(`✓ Usuario creado exitosamente - ID: ${resultado.id || resultado.insertId}`);
        
        // Resetear formulario
        limpiarFormulario();
        
        // Redirigir al listado
        setTimeout(() => {
            window.location.href = 'listado-usuarios.html';
        }, 1500);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al crear el usuario: ' + error.message);
    }
}

// Limpiar formulario
function limpiarFormulario() {
    document.getElementById('formulario-usuario').reset();
    document.getElementById('contrasena').classList.remove('is-invalid');
    document.getElementById('confirmar_contrasena').classList.remove('is-invalid');
}
