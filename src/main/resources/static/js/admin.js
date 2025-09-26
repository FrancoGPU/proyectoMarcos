function logout() {
    window.location.href = 'index.html';
}

// Datos simulados del backend
const datosSimulados = {
    pacientes: [
        { nombre: "Juan Pérez", condicion: "Hipertensión", edad: 45, especialidad: "Cardiología" },
        { nombre: "María García", condicion: "Diabetes", edad: 38, especialidad: "Endocrinología" },
        { nombre: "Carlos López", condicion: "Gripe", edad: 29, especialidad: "Medicina General" },
        { nombre: "Ana Martínez", condicion: "Hipertensión", edad: 52, especialidad: "Cardiología" },
        { nombre: "Luis Rodríguez", condicion: "Gripe", edad: 35, especialidad: "Medicina General" },
        { nombre: "Carmen Sánchez", condicion: "Migraña", edad: 42, especialidad: "Neurología" },
        { nombre: "Diego Torres", condicion: "Fractura", edad: 28, especialidad: "Traumatología" }
    ],
    empleados: [
        { nombre: "Dr. Martínez", puesto: "Cardiólogo", activo: true, especialidad: "Cardiología" },
        { nombre: "Dra. López", puesto: "Dermatóloga", activo: true, especialidad: "Dermatología" },
        { nombre: "Enf. García", puesto: "Enfermera", activo: false, especialidad: "Enfermería" },
        { nombre: "Dr. Sánchez", puesto: "Pediatra", activo: true, especialidad: "Pediatría" },
        { nombre: "Enf. Morales", puesto: "Enfermero", activo: true, especialidad: "Enfermería" },
        { nombre: "Dr. Rodríguez", puesto: "Neurólogo", activo: true, especialidad: "Neurología" },
        { nombre: "Dra. Fernández", puesto: "Traumatóloga", activo: true, especialidad: "Traumatología" }
    ],
    consultasPorEspecialidad: {
        "Cardiología": 45,
        "Medicina General": 38,
        "Pediatría": 32,
        "Dermatología": 28,
        "Neurología": 25,
        "Traumatología": 22,
        "Ginecología": 20,
        "Oftalmología": 18
    }
};

// Función para animar números
function animarNumero(elemento, valorFinal, duracion = 2000, sufijo = '') {
    if (!elemento) return;
    
    const valorInicial = 0;
    const incremento = valorFinal / (duracion / 50);
    let valorActual = valorInicial;

    const intervalo = setInterval(() => {
        valorActual += incremento;
        if (valorActual >= valorFinal) {
            valorActual = valorFinal;
            clearInterval(intervalo);
        }
        
        if (sufijo === 'S/') {
            elemento.textContent = sufijo + ' ' + Math.floor(valorActual).toLocaleString();
        } else {
            elemento.textContent = Math.floor(valorActual).toLocaleString() + sufijo;
        }
    }, 50);
}

// Cargar estadísticas principales
function cargarEstadisticas() {
    // Animar números con efectos visuales
    setTimeout(() => animarNumero(document.getElementById('totalPacientes'), 1247), 200);
    setTimeout(() => animarNumero(document.getElementById('totalEmpleados'), 89), 400);
    setTimeout(() => animarNumero(document.getElementById('citasHoy'), 156), 600);
    setTimeout(() => animarNumero(document.getElementById('ingresosMes'), 89500, 2000, 'S/'), 800);
}

// Crear gráfico de especialidades
function crearGraficoEspecialidades() {
    const canvas = document.getElementById('especialidadesChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const datos = datosSimulados.consultasPorEspecialidad;
    
    // Configuración del gráfico de barras simple
    const especialidades = Object.keys(datos);
    const valores = Object.values(datos);
    const maxValor = Math.max(...valores);
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Configuración
    const barWidth = (canvas.width - 100) / especialidades.length;
    const barMaxHeight = canvas.height - 80;
    
    // Colores para las barras
    const colores = ['#007bff', '#28a745', '#ffc107', '#dc3545', '#6f42c1', '#fd7e14', '#20c997', '#6c757d'];
    
    especialidades.forEach((especialidad, index) => {
        const valor = valores[index];
        const barHeight = (valor / maxValor) * barMaxHeight;
        const x = 50 + index * barWidth;
        const y = canvas.height - 40 - barHeight;
        
        // Dibujar barra
        ctx.fillStyle = colores[index % colores.length];
        ctx.fillRect(x + 5, y, barWidth - 10, barHeight);
        
        // Dibujar valor
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(valor.toString(), x + barWidth/2, y - 5);
        
        // Dibujar etiqueta
        ctx.save();
        ctx.translate(x + barWidth/2, canvas.height - 10);
        ctx.rotate(-Math.PI/4);
        ctx.textAlign = 'right';
        ctx.font = '10px Arial';
        ctx.fillText(especialidad, 0, 0);
        ctx.restore();
    });
}

// Actualizar datos en tiempo real
function actualizarDatos() {
    mostrarNotificacion('Actualizando datos...', 'info');
    
    setTimeout(() => {
        cargarEstadisticas();
        crearGraficoEspecialidades();
        actualizarActividad();
        mostrarNotificacion('Datos actualizados correctamente', 'success');
    }, 1500);
}

// Exportar reporte
function exportarReporte() {
    mostrarNotificacion('Generando reporte...', 'info');
    
    setTimeout(() => {
        mostrarNotificacion('Reporte exportado exitosamente', 'success');
    }, 2000);
}

// Ver todo el personal
function verTodoPersonal() {
    mostrarNotificacion('Redirigiendo a gestión de personal...', 'info');
}

// Actualizar feed de actividad
function actualizarActividad() {
    const actividades = [
        {
            icono: '✅',
            color: 'success',
            titulo: 'Nueva cita agendada',
            descripcion: 'María González - Cardiología con Dr. Martínez',
            tiempo: 'Hace 5 minutos'
        },
        {
            icono: '👨‍⚕️',
            color: 'info',
            titulo: 'Personal conectado',
            descripcion: 'Dr. López ha iniciado sesión en Dermatología',
            tiempo: 'Hace 12 minutos'
        },
        {
            icono: '⚠️',
            color: 'warning',
            titulo: 'Alerta de inventario',
            descripcion: 'Stock bajo en suministros médicos - Sala de Emergencias',
            tiempo: 'Hace 20 minutos'
        },
        {
            icono: '📊',
            color: 'primary',
            titulo: 'Reporte generado',
            descripcion: 'Informe mensual de consultas por especialidad',
            tiempo: 'Hace 35 minutos'
        }
    ];
    
    const feed = document.getElementById('actividadReciente');
    if (feed) {
        feed.innerHTML = actividades.map(actividad => `
            <div class="activity-item">
                <div class="activity-icon bg-${actividad.color}">${actividad.icono}</div>
                <div class="activity-content">
                    <strong>${actividad.titulo}</strong>
                    <p class="mb-0">${actividad.descripcion}</p>
                    <small class="text-muted">${actividad.tiempo}</small>
                </div>
            </div>
        `).join('');
    }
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

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(cargarEstadisticas, 300);
    setTimeout(crearGraficoEspecialidades, 800);
    setTimeout(actualizarActividad, 1200);
});
