let listaCitas = [];
let idCitaEditando = null; // Para saber si estamos creando o editando

document.addEventListener('DOMContentLoaded', () => {
    cargarCitasDeCookies();
    actualizarTabla();

    document.getElementById('formCita').addEventListener('submit', function(e) {
        e.preventDefault(); 
        gestionarGuardado();
    });

    document.getElementById('btnCancelar').addEventListener('click', cancelarEdicion);
});

function guardarCookies() {
    const jsonCitas = JSON.stringify(listaCitas);
    // Guardamos la cookie por 7 días
    const fechaExp = new Date();
    fechaExp.setTime(fechaExp.getTime() + (7 * 24 * 60 * 60 * 1000));
    document.cookie = `citasDavante=${encodeURIComponent(jsonCitas)}; expires=${fechaExp.toUTCString()}; path=/`;
}

function cargarCitasDeCookies() {
    const nombre = "citasDavante=";
    const cookies = document.cookie.split(';');
    
    for(let c of cookies) {
        let cookie = c.trim();
        if (cookie.indexOf(nombre) === 0) {
            try {
                // Recuperamos el texto, quitamos el nombre y decodificamos
                const jsonCitas = decodeURIComponent(cookie.substring(nombre.length));
                listaCitas = JSON.parse(jsonCitas);
            } catch (e) {
                console.error("Error al leer cookies", e);
                listaCitas = [];
            }
            return;
        }
    }
}

function gestionarGuardado() {
    if (!validarFormulario()) {
        return; 
    }

    const formulario = document.getElementById('formCita');
    
    const nuevaCita = {
        fechaHora: document.getElementById('fechaHora').value,
        dni: document.getElementById('dni').value.trim(),
        nombre: document.getElementById('nombre').value.trim(),
        apellidos: document.getElementById('apellidos').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        fechaNacimiento: document.getElementById('fechaNacimiento').value,
        observaciones: document.getElementById('observaciones').value.trim()
    };

    if (idCitaEditando) {
        const indice = listaCitas.findIndex(c => c.id === idCitaEditando);
        if (indice !== -1) {
            nuevaCita.id = idCitaEditando; 
            listaCitas[indice] = nuevaCita;
        }
        cancelarEdicion(); 
    } else {
        nuevaCita.id = Date.now().toString(); 
        listaCitas.push(nuevaCita);
        formulario.reset();
    }

    guardarCookies();
    actualizarTabla();
}

function validarFormulario() {
    let esValido = true;
    const errores = [];
    limpiarErrores(); // Quitamos marcas rojas previas

    const telefono = document.getElementById('telefono');
    const dni = document.getElementById('dni');
    const nombre = document.getElementById('nombre');
    const apellidos = document.getElementById('apellidos');
    const fecha = document.getElementById('fechaHora');
    const fechaNac = document.getElementById('fechaNacimiento');

    // Validación: Teléfono debe ser numérico
    if (!/^\d{9}$/.test(telefono.value.trim())) {
        marcarError(telefono, "El teléfono debe tener 9 dígitos numéricos.");
        esValido = false;
    }

    // Validación de campos vacíos obligatorios
    if (!dni.value.trim()) { marcarError(dni, "El DNI es obligatorio."); esValido = false; }
    if (!nombre.value.trim()) { marcarError(nombre, "El nombre es obligatorio."); esValido = false; }
    if (!apellidos.value.trim()) { marcarError(apellidos, "Los apellidos son obligatorios."); esValido = false; }
    if (!fecha.value) { marcarError(fecha, "La fecha de la cita es obligatoria."); esValido = false; }
    if (!fechaNac.value) { marcarError(fechaNac, "La fecha de nacimiento es obligatoria."); esValido = false; }

    return esValido;
}

function marcarError(input, mensaje) {
    input.classList.add('input-error');
    const contenedorErrores = document.getElementById('mensajesError');
    contenedorErrores.style.display = 'block';
    contenedorErrores.innerHTML += `<p>${mensaje}</p>`;
}

function limpiarErrores() {
    const inputs = document.querySelectorAll('.input-error');
    inputs.forEach(input => input.classList.remove('input-error'));
    const contenedorErrores = document.getElementById('mensajesError');
    contenedorErrores.innerHTML = '';
    contenedorErrores.style.display = 'none';
}

function actualizarTabla() {
    const tbody = document.getElementById('listaCitasBody');
    tbody.innerHTML = '';

    if (listaCitas.length === 0) {
        // Mostrar "Dato vacío" si no hay citas
        tbody.innerHTML = '<tr id="mensajeVacio"><td colspan="7" style="text-align: center;">Dato vacío</td></tr>';
        return;
    }

    listaCitas.sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

    listaCitas.forEach((cita, index) => {
        const fila = document.createElement('tr');
        // Mostrar Orden, NO el ID
        fila.innerHTML = `
            <td>${index + 1}</td>
            <td>${cita.fechaHora.replace('T', ' ')}</td>
            <td>${cita.nombre} ${cita.apellidos}</td>
            <td>${cita.dni}</td>
            <td>${cita.telefono}</td>
            <td>${cita.observaciones}</td>
            <td>
                <button class="btn-editar" onclick="cargarCitaParaEditar('${cita.id}')">Modificar</button>
                <button class="btn-eliminar" onclick="eliminarCita('${cita.id}')">Eliminar</button>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

function eliminarCita(id) {
    if (confirm('¿Seguro que deseas eliminar esta cita?')) {
        listaCitas = listaCitas.filter(c => c.id !== id);
        guardarCookies();
        actualizarTabla();
    }
}

// Cargar desde la memoria (Cookie), no desde el HTML
function cargarCitaParaEditar(id) {
    const cita = listaCitas.find(c => c.id === id);
    if (cita) {
        document.getElementById('fechaHora').value = cita.fechaHora;
        document.getElementById('dni').value = cita.dni;
        document.getElementById('nombre').value = cita.nombre;
        document.getElementById('apellidos').value = cita.apellidos;
        document.getElementById('telefono').value = cita.telefono;
        document.getElementById('fechaNacimiento').value = cita.fechaNacimiento;
        document.getElementById('observaciones').value = cita.observaciones;

        idCitaEditando = id;
        document.getElementById('btnGuardar').textContent = 'Actualizar Cita';
        document.getElementById('btnGuardar').style.backgroundColor = '#f39c12'; 
        document.getElementById('btnCancelar').style.display = 'inline-block';
        
        limpiarErrores();
        window.scrollTo(0, 0); 
    }
}

function cancelarEdicion() {
    idCitaEditando = null;
    document.getElementById('formCita').reset();
    document.getElementById('btnGuardar').textContent = 'Guardar Cita';
    document.getElementById('btnGuardar').style.backgroundColor = '#28a745';
    document.getElementById('btnCancelar').style.display = 'none';
    limpiarErrores();
}