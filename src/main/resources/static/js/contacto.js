// Funcionalidad para la página de contacto médico
document.addEventListener('DOMContentLoaded', function() {
    configurarChat();
    configurarConsultaRapida();
    scrollToBottom();
});

// Configurar funcionalidad del chat
function configurarChat() {
    const chatForm = document.getElementById('chatForm');
    const messageInput = document.getElementById('messageInput');

    if (chatForm && messageInput) {
        chatForm.addEventListener('submit', function(e) {
            e.preventDefault();
            enviarMensaje();
        });

        // Enviar con Enter
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                enviarMensaje();
            }
        });
    }
}

// Configurar consulta rápida
function configurarConsultaRapida() {
    const consultaForm = document.getElementById('consultaRapidaForm');
    
    if (consultaForm) {
        consultaForm.addEventListener('submit', function(e) {
            e.preventDefault();
            enviarConsultaRapida();
        });
    }
}

// Enviar mensaje en el chat
function enviarMensaje() {
    const messageInput = document.getElementById('messageInput');
    const mensaje = messageInput.value.trim();
    
    if (mensaje === '') return;
    
    // Agregar mensaje del paciente al chat
    agregarMensajeAlChat(mensaje, 'patient');
    
    // Limpiar input
    messageInput.value = '';
    
    // Simular respuesta del médico (en una aplicación real, esto vendría del servidor)
    setTimeout(() => {
        simularRespuestaMedico();
    }, 2000);
}

// Agregar mensaje al chat
function agregarMensajeAlChat(mensaje, tipo) {
    const chatMessages = document.getElementById('chatMessages');
    const tiempoActual = new Date().toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${tipo}-message`;
    
    if (tipo === 'patient') {
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-header">
                    <strong>Yo</strong>
                    <small class="text-muted">Ahora</small>
                </div>
                <p>${mensaje}</p>
            </div>
            <div class="message-avatar">👤</div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-avatar">👨‍⚕️</div>
            <div class="message-content">
                <div class="message-header">
                    <strong>Dr. Martínez</strong>
                    <small class="text-muted">Ahora</small>
                </div>
                <p>${mensaje}</p>
            </div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Simular respuesta del médico
function simularRespuestaMedico() {
    const respuestas = [
        "Gracias por su mensaje. He recibido su consulta y la revisaré a la brevedad.",
        "Entiendo su preocupación. Basándome en su historial, esto es normal. Le recomiendo continuar con el tratamiento.",
        "Excelente pregunta. En su caso, sugiero que mantenga las medidas que hemos establecido.",
        "He revisado su consulta. Todo parece estar en orden. Si persisten los síntomas, contacte inmediatamente.",
        "Perfecto, veo que está siguiendo las indicaciones correctamente. Continue así."
    ];
    
    const respuestaAleatoria = respuestas[Math.floor(Math.random() * respuestas.length)];
    agregarMensajeAlChat(respuestaAleatoria, 'doctor');
}

// Cambiar chat activo
function cambiarChat(doctorId) {
    // Remover clase active de todos los doctores
    document.querySelectorAll('.doctor-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Agregar clase active al doctor seleccionado
    event.target.closest('.doctor-item').classList.add('active');
    
    // Cargar chat del médico seleccionado
    cargarChatMedico(doctorId);
    
    mostrarNotificacion('Chat cambiado correctamente', 'info');
}

// Cargar chat de un médico específico
function cargarChatMedico(doctorId) {
    const doctorInfo = {
        'martinez': {
            nombre: 'Dr. Carlos Martínez',
            especialidad: 'Cardiología',
            avatar: '👨‍⚕️',
            estado: 'En línea'
        },
        'lopez': {
            nombre: 'Dra. María López',
            especialidad: 'Dermatología',
            avatar: '👩‍⚕️',
            estado: 'Ausente'
        },
        'garcia': {
            nombre: 'Dr. Roberto García',
            especialidad: 'Medicina General',
            avatar: '👨‍⚕️',
            estado: 'Desconectado'
        }
    };
    
    const doctor = doctorInfo[doctorId];
    if (doctor) {
        // Actualizar header del chat
        const chatHeader = document.querySelector('.chat-container .card-header');
        chatHeader.innerHTML = `
            <div class="d-flex align-items-center">
                <div class="doctor-avatar me-3">
                    <span>${doctor.avatar}</span>
                </div>
                <div>
                    <h6 class="mb-0">${doctor.nombre}</h6>
                    <small class="text-muted">${doctor.especialidad}</small>
                </div>
            </div>
            <div class="status-indicator">
                <span class="badge ${doctor.estado === 'En línea' ? 'bg-success' : doctor.estado === 'Ausente' ? 'bg-warning' : 'bg-secondary'}">${doctor.estado}</span>
            </div>
        `;
        
        // Limpiar mensajes anteriores
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = `
            <div class="message doctor-message">
                <div class="message-avatar">${doctor.avatar}</div>
                <div class="message-content">
                    <div class="message-header">
                        <strong>${doctor.nombre}</strong>
                        <small class="text-muted">Hace 1 hora</small>
                    </div>
                    <p>Hola, ¿en qué puedo ayudarle hoy?</p>
                </div>
            </div>
        `;
    }
}

// Enviar consulta rápida
function enviarConsultaRapida() {
    const tipoConsulta = document.getElementById('tipoConsulta').value;
    const mensaje = document.querySelector('#consultaRapidaForm textarea').value.trim();
    
    if (!tipoConsulta || !mensaje) {
        mostrarNotificacion('Por favor complete todos los campos', 'error');
        return;
    }
    
    // Simular envío
    mostrarNotificacion('Enviando consulta...', 'info');
    
    setTimeout(() => {
        mostrarNotificacion('Consulta enviada exitosamente. El médico responderá pronto.', 'success');
        
        // Limpiar formulario
        document.getElementById('consultaRapidaForm').reset();
        
        // Agregar mensaje al chat principal
        const tipoTexto = document.querySelector(`#tipoConsulta option[value="${tipoConsulta}"]`).textContent;
        agregarMensajeAlChat(`${tipoTexto}: ${mensaje}`, 'patient');
        
    }, 1500);
}

// Adjuntar archivo
function adjuntarArchivo() {
    const modal = new bootstrap.Modal(document.getElementById('adjuntarModal'));
    modal.show();
}

// Enviar archivo adjunto
function enviarArchivo() {
    const archivoInput = document.getElementById('archivoInput');
    const archivo = archivoInput.files[0];
    
    if (!archivo) {
        mostrarNotificacion('Por favor seleccione un archivo', 'error');
        return;
    }
    
    // Validar tamaño (5MB máximo)
    if (archivo.size > 5 * 1024 * 1024) {
        mostrarNotificacion('El archivo es muy grande. Máximo 5MB.', 'error');
        return;
    }
    
    // Simular envío de archivo
    mostrarNotificacion('Subiendo archivo...', 'info');
    
    setTimeout(() => {
        // Cerrar modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('adjuntarModal'));
        modal.hide();
        
        // Agregar mensaje con archivo al chat
        agregarMensajeAlChat(`📎 Archivo adjunto: ${archivo.name}`, 'patient');
        
        mostrarNotificacion('Archivo enviado exitosamente', 'success');
        
        // Limpiar formulario
        archivoInput.value = '';
        
    }, 2000);
}

// Hacer scroll al final del chat
function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 100);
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