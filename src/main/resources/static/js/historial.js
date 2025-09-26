// Funcionalidad para la página de historial médico
document.addEventListener('DOMContentLoaded', function() {
    configurarFiltrosHistorial();
    configurarBusqueda();
});

// Configurar filtros del historial
function configurarFiltrosHistorial() {
    const filtroAno = document.getElementById('filtroAno');
    const filtroEspecialidad = document.getElementById('filtroEspecialidad');

    if (filtroAno) {
        filtroAno.addEventListener('change', filtrarHistorial);
    }
    if (filtroEspecialidad) {
        filtroEspecialidad.addEventListener('change', filtrarHistorial);
    }
}

// Configurar búsqueda en historial
function configurarBusqueda() {
    const buscarInput = document.getElementById('buscarHistorial');
    if (buscarInput) {
        buscarInput.addEventListener('input', buscarEnHistorial);
    }
}

// Filtrar historial por año y especialidad
function filtrarHistorial() {
    const filtroAno = document.getElementById('filtroAno').value;
    const filtroEspecialidad = document.getElementById('filtroEspecialidad').value;
    
    const items = document.querySelectorAll('.timeline-item');
    
    items.forEach(item => {
        let mostrar = true;
        
        // Filtro por año
        if (filtroAno && item.dataset.year !== filtroAno) {
            mostrar = false;
        }
        
        // Filtro por especialidad
        if (filtroEspecialidad && item.dataset.especialidad !== filtroEspecialidad) {
            mostrar = false;
        }
        
        // Mostrar u ocultar item
        item.style.display = mostrar ? 'flex' : 'none';
    });
}

// Buscar en el historial
function buscarEnHistorial() {
    const termino = document.getElementById('buscarHistorial').value.toLowerCase();
    const items = document.querySelectorAll('.timeline-item');
    
    items.forEach(item => {
        const contenido = item.textContent.toLowerCase();
        const coincide = contenido.includes(termino);
        item.style.display = coincide ? 'flex' : 'none';
    });
}

// Ver detalles de una consulta
function verDetalles(consultaId) {
    const detalles = obtenerDetallesConsulta(consultaId);
    const modal = new bootstrap.Modal(document.getElementById('detallesModal'));
    const contenido = document.getElementById('detallesContent');
    
    contenido.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h6>📅 Información de la Consulta</h6>
                <table class="table table-borderless">
                    <tr><td><strong>Fecha:</strong></td><td>${detalles.fecha}</td></tr>
                    <tr><td><strong>Médico:</strong></td><td>${detalles.medico}</td></tr>
                    <tr><td><strong>Especialidad:</strong></td><td>${detalles.especialidad}</td></tr>
                    <tr><td><strong>Consultorio:</strong></td><td>${detalles.consultorio}</td></tr>
                    <tr><td><strong>Duración:</strong></td><td>${detalles.duracion}</td></tr>
                </table>
            </div>
            <div class="col-md-6">
                <h6>👤 Datos del Paciente</h6>
                <table class="table table-borderless">
                    <tr><td><strong>Peso:</strong></td><td>${detalles.peso}</td></tr>
                    <tr><td><strong>Altura:</strong></td><td>${detalles.altura}</td></tr>
                    <tr><td><strong>Presión:</strong></td><td>${detalles.presion}</td></tr>
                    <tr><td><strong>Temperatura:</strong></td><td>${detalles.temperatura}</td></tr>
                    <tr><td><strong>Frecuencia cardíaca:</strong></td><td>${detalles.frecuencia}</td></tr>
                </table>
            </div>
        </div>
        <hr>
        <div class="row">
            <div class="col-12">
                <h6>📝 Motivo de Consulta</h6>
                <p>${detalles.motivo}</p>
                
                <h6>🔍 Examen Físico</h6>
                <p>${detalles.examen}</p>
                
                <h6>🩺 Diagnóstico</h6>
                <p>${detalles.diagnostico}</p>
                
                <h6>💊 Tratamiento y Recomendaciones</h6>
                <p>${detalles.tratamiento}</p>
                
                ${detalles.examenes ? `
                <h6>🧪 Exámenes Solicitados</h6>
                <ul>
                    ${detalles.examenes.map(examen => `<li>${examen}</li>`).join('')}
                </ul>
                ` : ''}
                
                ${detalles.proximaConsulta ? `
                <h6>📅 Próxima Consulta</h6>
                <p><strong>${detalles.proximaConsulta}</strong></p>
                ` : ''}
            </div>
        </div>
    `;
    
    modal.show();
}

// Obtener detalles de una consulta (simulado)
function obtenerDetallesConsulta(consultaId) {
    const consultas = {
        1: {
            fecha: "8 de Octubre, 2024",
            medico: "Dra. María López",
            especialidad: "Dermatología",
            consultorio: "108",
            duracion: "30 minutos",
            peso: "68 kg",
            altura: "165 cm",
            presion: "120/80 mmHg",
            temperatura: "36.5°C",
            frecuencia: "72 bpm",
            motivo: "El paciente consulta por aparición de una nueva mancha en la espalda y solicita revisión general de lunares existentes.",
            examen: "Se realiza dermatoscopia completa. Piel en general en buen estado. Nueva lesión pigmentada de 4mm en región escapular derecha, bordes regulares, coloración homogénea.",
            diagnostico: "Nevus melanocítico benigno. No se observan características de malignidad en la lesión nueva ni en los lunares existentes.",
            tratamiento: "Se recomienda autoexamen mensual de la piel y control dermatológico anual. Protección solar diaria. No requiere tratamiento específico.",
            proximaConsulta: "Octubre 2025 (control anual)"
        },
        2: {
            fecha: "15 de Septiembre, 2024",
            medico: "Dr. Carlos Martínez",
            especialidad: "Cardiología",
            consultorio: "205",
            duracion: "45 minutos",
            peso: "69 kg",
            altura: "165 cm",
            presion: "130/85 mmHg",
            temperatura: "36.2°C",
            frecuencia: "68 bpm",
            motivo: "Control de hipertensión arterial. Paciente refiere adherencia al tratamiento con Enalapril.",
            examen: "Paciente consciente, orientado. Auscultación cardiopulmonar normal. Extremidades sin edemas. Pulsos periféricos presentes.",
            diagnostico: "Hipertensión arterial grado I en tratamiento, controlada. Respuesta favorable a Enalapril 10mg.",
            tratamiento: "Continuar con Enalapril 10mg una vez al día. Mantener dieta hiposódica y ejercicio regular. Control de peso.",
            examenes: ["Electrocardiograma", "Ecocardiograma Doppler", "Perfil lipídico"],
            proximaConsulta: "15 de Enero, 2025"
        },
        3: {
            fecha: "2 de Agosto, 2024",
            medico: "Dr. Roberto García",
            especialidad: "Medicina General",
            consultorio: "301",
            duracion: "40 minutos",
            peso: "68.5 kg",
            altura: "165 cm",
            presion: "125/82 mmHg",
            temperatura: "36.3°C",
            frecuencia: "70 bpm",
            motivo: "Chequeo médico preventivo anual. Paciente asintomático, solicita evaluación general de salud.",
            examen: "Examen físico completo normal. Buen estado general. Abdomen blando, no doloroso. Auscultación cardiopulmonar sin alteraciones.",
            diagnostico: "Estado de salud satisfactorio. Parámetros dentro de rangos normales para la edad.",
            tratamiento: "Mantener hábitos saludables. Continuar con actividad física regular. Dieta balanceada. Suplemento de Vitamina D3.",
            examenes: ["Hemograma completo", "Perfil bioquímico", "Perfil lipídico", "Glucosa en ayunas", "Examen general de orina"],
            proximaConsulta: "Agosto 2025 (chequeo anual)"
        },
        4: {
            fecha: "20 de Noviembre, 2023",
            medico: "Dra. Ana Morales",
            especialidad: "Medicina General",
            consultorio: "301",
            duracion: "15 minutos",
            peso: "67 kg",
            altura: "165 cm",
            presion: "118/78 mmHg",
            temperatura: "36.4°C",
            frecuencia: "74 bpm",
            motivo: "Aplicación de vacuna antigripal estacional 2023.",
            examen: "Paciente en buen estado general. Zona de aplicación sin alteraciones previas.",
            diagnostico: "Aplicación exitosa de vacuna antigripal. Sin reacciones adversas inmediatas.",
            tratamiento: "Observación por 15 minutos post-vacunación. Recomendaciones generales de cuidado del sitio de inyección.",
            proximaConsulta: "Noviembre 2024 (vacunación anual)"
        }
    };
    
    return consultas[consultaId] || {};
}

// Descargar resultados de consulta
function descargarResultados(consultaId) {
    mostrarNotificacion('Generando archivo PDF...', 'info');
    
    // Simular descarga
    setTimeout(() => {
        mostrarNotificacion('Archivo descargado exitosamente', 'success');
    }, 2000);
}

// Imprimir detalles de consulta
function imprimirDetalles() {
    const contenido = document.getElementById('detallesContent').innerHTML;
    const ventanaImpresion = window.open('', '_blank');
    
    ventanaImpresion.document.write(`
        <html>
            <head>
                <title>Detalles de Consulta - Clínica UTP</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .table { width: 100%; border-collapse: collapse; }
                    .table td { padding: 8px; border: 1px solid #ddd; }
                    h6 { color: #0d6efd; margin-top: 20px; }
                </style>
            </head>
            <body>
                <h2>🏥 Clínica UTP - Detalles de Consulta</h2>
                ${contenido}
            </body>
        </html>
    `);
    
    ventanaImpresion.document.close();
    ventanaImpresion.print();
}

// Función auxiliar para mostrar notificaciones
function mostrarNotificacion(mensaje, tipo) {
    const notificacion = document.createElement('div');
    notificacion.className = `alert alert-${tipo === 'success' ? 'success' : tipo === 'error' ? 'danger' : 'info'} alert-dismissible fade show position-fixed`;
    notificacion.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notificacion.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        if (notificacion.parentNode) {
            notificacion.remove();
        }
    }, 5000);
}