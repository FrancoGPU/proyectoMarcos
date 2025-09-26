// Funcionalidad para la página de citas
document.addEventListener('DOMContentLoaded', function() {
    configurarFiltros();
    configurarEspecialidades();
    establecerFechaMinima();
});

// Configurar filtros de citas
function configurarFiltros() {
    const filtroEstado = document.getElementById('filtroEstado');
    const filtroMedico = document.getElementById('filtroMedico');
    const filtroFecha = document.getElementById('filtroFecha');

    if (filtroEstado) {
        filtroEstado.addEventListener('change', filtrarCitas);
    }
    if (filtroMedico) {
        filtroMedico.addEventListener('change', filtrarCitas);
    }
    if (filtroFecha) {
        filtroFecha.addEventListener('change', filtrarCitas);
    }
}

// Filtrar citas según criterios seleccionados
function filtrarCitas() {
    const filtroEstado = document.getElementById('filtroEstado').value;
    const filtroMedico = document.getElementById('filtroMedico').value;
    const filtroFecha = document.getElementById('filtroFecha').value;
    
    const citas = document.querySelectorAll('#listaCitas .col-12');
    
    citas.forEach(cita => {
        let mostrar = true;
        
        // Filtro por estado
        if (filtroEstado && cita.dataset.estado !== filtroEstado) {
            mostrar = false;
        }
        
        // Filtro por médico
        if (filtroMedico && cita.dataset.medico !== filtroMedico) {
            mostrar = false;
        }
        
        // Mostrar u ocultar cita
        cita.style.display = mostrar ? 'block' : 'none';
    });
}

// Configurar especialidades y médicos
function configurarEspecialidades() {
    const especialidadSelect = document.getElementById('especialidad');
    const medicoSelect = document.getElementById('medico');
    
    if (especialidadSelect && medicoSelect) {
        especialidadSelect.addEventListener('change', function() {
            const especialidad = this.value;
            cargarMedicos(especialidad, medicoSelect);
        });
    }
}

// Cargar médicos según especialidad
function cargarMedicos(especialidad, medicoSelect) {
    const medicos = {
        'cardiologia': [
            { value: 'dr-martinez', text: 'Dr. Martínez' },
            { value: 'dra-rodriguez', text: 'Dra. Rodríguez' }
        ],
        'dermatologia': [
            { value: 'dra-lopez', text: 'Dra. López' },
            { value: 'dr-sanchez', text: 'Dr. Sánchez' }
        ],
        'medicina-general': [
            { value: 'dr-garcia', text: 'Dr. García' },
            { value: 'dra-morales', text: 'Dra. Morales' }
        ],
        'pediatria': [
            { value: 'dra-fernandez', text: 'Dra. Fernández' },
            { value: 'dr-torres', text: 'Dr. Torres' }
        ],
        'ginecologia': [
            { value: 'dra-jimenez', text: 'Dra. Jiménez' },
            { value: 'dra-castro', text: 'Dra. Castro' }
        ]
    };
    
    // Limpiar opciones anteriores
    medicoSelect.innerHTML = '<option value="">Seleccionar médico</option>';
    
    // Agregar médicos de la especialidad seleccionada
    if (medicos[especialidad]) {
        medicos[especialidad].forEach(medico => {
            const option = document.createElement('option');
            option.value = medico.value;
            option.textContent = medico.text;
            medicoSelect.appendChild(option);
        });
    }
}

// Establecer fecha mínima (hoy)
function establecerFechaMinima() {
    const fechaInput = document.getElementById('fechaCita');
    if (fechaInput) {
        const hoy = new Date();
        const fechaMinima = hoy.toISOString().split('T')[0];
        fechaInput.min = fechaMinima;
    }
}

// Agendar nueva cita
function agendarCita() {
    const form = document.getElementById('formNuevaCita');
    const formData = new FormData(form);
    
    // Validar formulario
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    // Obtener datos del formulario
    const especialidad = document.getElementById('especialidad').value;
    const medico = document.getElementById('medico').value;
    const fecha = document.getElementById('fechaCita').value;
    const hora = document.getElementById('horaCita').value;
    const motivo = document.getElementById('motivoCita').value;
    
    // Simular proceso de agendamiento
    mostrarNotificacion('Procesando solicitud...', 'info');
    
    setTimeout(() => {
        // Cerrar modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('nuevaCitaModal'));
        modal.hide();
        
        // Limpiar formulario
        form.reset();
        form.classList.remove('was-validated');
        
        // Mostrar confirmación
        mostrarNotificacion('¡Cita agendada exitosamente!', 'success');
        
        // Recargar lista de citas (en una aplicación real, esto vendría del servidor)
        // agregarNuevaCitaALista(especialidad, medico, fecha, hora, motivo);
        
    }, 1500);
}

// Reprogramar cita
function reprogramarCita(citaId) {
    mostrarNotificacion('Función de reprogramación en desarrollo', 'info');
}

// Cancelar cita
function cancelarCita(citaId) {
    if (confirm('¿Está seguro que desea cancelar esta cita?')) {
        mostrarNotificacion('Cita cancelada exitosamente', 'success');
        // Aquí se actualizaría el estado de la cita
    }
}

// Ver resultados de cita completada
function verResultados(citaId) {
    mostrarNotificacion('Redirigiendo a resultados...', 'info');
    // Aquí se abriría una página con los resultados de la cita
}

// Función auxiliar para mostrar notificaciones
function mostrarNotificacion(mensaje, tipo) {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.className = `alert alert-${tipo === 'success' ? 'success' : tipo === 'error' ? 'danger' : 'info'} alert-dismissible fade show position-fixed`;
    notificacion.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notificacion.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Agregar al body
    document.body.appendChild(notificacion);
    
    // Remover automáticamente después de 5 segundos
    setTimeout(() => {
        if (notificacion.parentNode) {
            notificacion.remove();
        }
    }, 5000);
}