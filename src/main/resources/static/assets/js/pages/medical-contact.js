/**
 * Módulo específico para Contacto Médico
 * Maneja el chat médico, consultas rápidas y adjuntar archivos
 */

import { DOMUtils } from '../utils/dom.utils.js';
import { Utils } from '../utils/general.utils.js';

export default class MedicalContact {
    constructor() {
        this.authService = window.App?.services.auth;
        this.notificationService = window.App?.services.notification;
        this.userData = null;
        this.currentDoctor = null;
        this.doctors = this.initDoctors();
        
        this.init();
    }

    /**
     * Inicializa el módulo de contacto médico
     */
    async init() {
        console.log('💬 Inicializando Contacto Médico');
        
        try {
            // Obtener datos del usuario
            await this.loadUserData();
            
            // Configurar chat
            this.setupChat();
            
            // Configurar consulta rápida
            this.setupQuickConsultation();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Scroll inicial al final
            this.scrollToBottom();
            
            // Cargar chat por defecto
            this.loadDefaultChat();
            
            console.log('✅ Contacto médico inicializado');
            
        } catch (error) {
            console.error('❌ Error al inicializar contacto médico:', error);
            this.notificationService?.error('Error al cargar el sistema de contacto');
        }
    }

    /**
     * Inicializa la información de los doctores
     */
    initDoctors() {
        return {
            'martinez': {
                id: 'martinez',
                nombre: 'Dr. Carlos Martínez',
                especialidad: 'Cardiología',
                avatar: '👨‍⚕️',
                estado: 'En línea',
                lastMessage: 'Hola, ¿en qué puedo ayudarle hoy?',
                isActive: true
            },
            'lopez': {
                id: 'lopez',
                nombre: 'Dra. María López',
                especialidad: 'Dermatología',
                avatar: '👩‍⚕️',
                estado: 'Ausente',
                lastMessage: 'Disculpe la demora, estoy en consulta.',
                isActive: false
            },
            'garcia': {
                id: 'garcia',
                nombre: 'Dr. Roberto García',
                especialidad: 'Medicina General',
                avatar: '👨‍⚕️',
                estado: 'Desconectado',
                lastMessage: 'Estaré disponible mañana a las 8:00 AM.',
                isActive: false
            },
            'fernandez': {
                id: 'fernandez',
                nombre: 'Dra. Ana Fernández',
                especialidad: 'Pediatría',
                avatar: '👩‍⚕️',
                estado: 'En línea',
                lastMessage: '¿Cómo está el pequeño paciente?',
                isActive: true
            }
        };
    }

    /**
     * Carga los datos del usuario
     */
    async loadUserData() {
        this.userData = this.authService?.getCurrentUser();
        
        if (!this.userData) {
            throw new Error('No se pudo obtener los datos del usuario');
        }

        await this.delay(200);
    }

    /**
     * Configura la funcionalidad del chat
     */
    setupChat() {
        const chatForm = DOMUtils.$('#chatForm');
        const messageInput = DOMUtils.$('#messageInput');

        if (chatForm && messageInput) {
            chatForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.sendMessage();
            });

            // Enviar con Enter
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
    }

    /**
     * Configura consulta rápida
     */
    setupQuickConsultation() {
        const consultaForm = DOMUtils.$('#consultaRapidaForm');
        
        if (consultaForm) {
            consultaForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.sendQuickConsultation();
            });
        }
    }

    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Hacer métodos disponibles globalmente para los botones
        window.medicalContact = this;
    }

    /**
     * Carga chat por defecto (primer doctor disponible)
     */
    loadDefaultChat() {
        const availableDoctor = Object.values(this.doctors).find(doctor => doctor.isActive);
        if (availableDoctor) {
            this.switchChat(availableDoctor.id);
        }
    }

    /**
     * Envía mensaje en el chat
     */
    sendMessage() {
        const messageInput = DOMUtils.$('#messageInput');
        const mensaje = messageInput.value.trim();
        
        if (mensaje === '') return;
        
        // Agregar mensaje del paciente al chat
        this.addMessageToChat(mensaje, 'patient');
        
        // Limpiar input
        messageInput.value = '';
        
        // Simular respuesta del médico (en aplicación real vendría del servidor)
        setTimeout(() => {
            this.simulateDoctorResponse();
        }, 2000);
    }

    /**
     * Agrega mensaje al chat
     */
    addMessageToChat(mensaje, tipo) {
        const chatMessages = DOMUtils.$('#chatMessages');
        if (!chatMessages) return;

        const currentTime = new Date().toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        const messageDiv = DOMUtils.createElement('div', {
            className: `message ${tipo}-message fade-in-up`
        });
        
        if (tipo === 'patient') {
            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-header">
                        <strong>${this.userData?.name || 'Yo'}</strong>
                        <small class="text-muted">Ahora</small>
                    </div>
                    <p>${mensaje}</p>
                </div>
                <div class="message-avatar">
                    <div class="user-avatar bg-primary text-white">
                        ${this.userData?.name?.charAt(0) || '👤'}
                    </div>
                </div>
            `;
        } else {
            const doctor = this.currentDoctor || this.doctors.martinez;
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <div class="doctor-avatar">
                        ${doctor.avatar}
                    </div>
                </div>
                <div class="message-content">
                    <div class="message-header">
                        <strong>${doctor.nombre}</strong>
                        <small class="text-muted">Ahora</small>
                    </div>
                    <p>${mensaje}</p>
                </div>
            `;
        }
        
        chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    /**
     * Simula respuesta del médico
     */
    simulateDoctorResponse() {
        const respuestas = [
            "Gracias por su mensaje. He recibido su consulta y la revisaré a la brevedad.",
            "Entiendo su preocupación. Basándome en su historial, esto es normal. Le recomiendo continuar con el tratamiento.",
            "Excelente pregunta. En su caso, sugiero que mantenga las medidas que hemos establecido.",
            "He revisado su consulta. Todo parece estar en orden. Si persisten los síntomas, contacte inmediatamente.",
            "Perfecto, veo que está siguiendo las indicaciones correctamente. Continúe así.",
            "Le voy a recetar un medicamento adicional. Por favor, pase por farmacia.",
            "Es importante que programe una cita de seguimiento la próxima semana.",
            "Los resultados de sus análisis se ven bien. No hay nada de qué preocuparse."
        ];
        
        const randomResponse = respuestas[Math.floor(Math.random() * respuestas.length)];
        this.addMessageToChat(randomResponse, 'doctor');
        
        // Mostrar notificación de nuevo mensaje
        this.notificationService?.info('Nuevo mensaje del doctor');
    }

    /**
     * Cambia chat activo
     */
    switchChat(doctorId) {
        // Remover clase active de todos los doctores
        DOMUtils.$$('.doctor-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Agregar clase active al doctor seleccionado
        const selectedDoctor = DOMUtils.$(`[data-doctor="${doctorId}"]`);
        if (selectedDoctor) {
            selectedDoctor.classList.add('active');
        }
        
        // Cargar chat del médico seleccionado
        this.loadDoctorChat(doctorId);
        
        this.notificationService?.info('Chat cambiado correctamente');
    }

    /**
     * Carga chat de un médico específico
     */
    loadDoctorChat(doctorId) {
        const doctor = this.doctors[doctorId];
        if (!doctor) return;
        
        this.currentDoctor = doctor;
        
        // Actualizar header del chat
        const chatHeader = DOMUtils.$('.chat-container .card-header');
        if (chatHeader) {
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
                    <span class="badge ${this.getStatusColor(doctor.estado)}">${doctor.estado}</span>
                </div>
            `;
        }
        
        // Limpiar mensajes anteriores y agregar mensaje inicial
        const chatMessages = DOMUtils.$('#chatMessages');
        if (chatMessages) {
            chatMessages.innerHTML = `
                <div class="message doctor-message">
                    <div class="message-avatar">
                        <div class="doctor-avatar">${doctor.avatar}</div>
                    </div>
                    <div class="message-content">
                        <div class="message-header">
                            <strong>${doctor.nombre}</strong>
                            <small class="text-muted">Hace 1 hora</small>
                        </div>
                        <p>${doctor.lastMessage}</p>
                    </div>
                </div>
            `;
        }
        
        this.scrollToBottom();
    }

    /**
     * Envía consulta rápida
     */
    async sendQuickConsultation() {
        const tipoConsulta = DOMUtils.$('#tipoConsulta')?.value;
        const mensaje = DOMUtils.$('#consultaRapidaForm textarea')?.value.trim();
        
        if (!tipoConsulta || !mensaje) {
            this.notificationService?.error('Por favor complete todos los campos');
            return;
        }
        
        try {
            // Simular envío
            this.notificationService?.info('Enviando consulta...');
            
            await this.delay(1500);
            
            this.notificationService?.success('Consulta enviada exitosamente. El médico responderá pronto.');
            
            // Limpiar formulario
            const form = DOMUtils.$('#consultaRapidaForm');
            if (form) form.reset();
            
            // Agregar mensaje al chat principal
            const tipoOption = DOMUtils.$(`#tipoConsulta option[value="${tipoConsulta}"]`);
            const tipoTexto = tipoOption?.textContent || tipoConsulta;
            this.addMessageToChat(`${tipoTexto}: ${mensaje}`, 'patient');
            
        } catch (error) {
            console.error('Error al enviar consulta:', error);
            this.notificationService?.error('Error al enviar la consulta');
        }
    }

    /**
     * Adjunta archivo
     */
    attachFile() {
        const modal = new bootstrap.Modal(DOMUtils.$('#adjuntarModal'));
        modal.show();
    }

    /**
     * Envía archivo adjunto
     */
    async sendFile() {
        const archivoInput = DOMUtils.$('#archivoInput');
        const archivo = archivoInput?.files[0];
        
        if (!archivo) {
            this.notificationService?.error('Por favor seleccione un archivo');
            return;
        }
        
        // Validar tamaño (5MB máximo)
        if (archivo.size > 5 * 1024 * 1024) {
            this.notificationService?.error('El archivo es muy grande. Máximo 5MB.');
            return;
        }
        
        // Validar tipos de archivo permitidos
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(archivo.type)) {
            this.notificationService?.error('Tipo de archivo no permitido. Solo se permiten imágenes, PDF y documentos Word.');
            return;
        }
        
        try {
            // Simular envío de archivo
            this.notificationService?.info('Subiendo archivo...');
            
            await this.delay(2000);
            
            // Cerrar modal
            const modal = bootstrap.Modal.getInstance(DOMUtils.$('#adjuntarModal'));
            if (modal) modal.hide();
            
            // Agregar mensaje con archivo al chat
            const fileIcon = this.getFileIcon(archivo.type);
            const fileSize = this.formatFileSize(archivo.size);
            this.addMessageToChat(
                `${fileIcon} <strong>Archivo adjunto:</strong> ${archivo.name} (${fileSize})`, 
                'patient'
            );
            
            this.notificationService?.success('Archivo enviado exitosamente');
            
            // Limpiar formulario
            if (archivoInput) archivoInput.value = '';
            
        } catch (error) {
            console.error('Error al enviar archivo:', error);
            this.notificationService?.error('Error al enviar el archivo');
        }
    }

    /**
     * Obtiene el icono según el tipo de archivo
     */
    getFileIcon(mimeType) {
        if (mimeType.startsWith('image/')) return '🖼️';
        if (mimeType === 'application/pdf') return '📄';
        if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
        return '📎';
    }

    /**
     * Formatea el tamaño del archivo
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Obtiene el color del badge según el estado
     */
    getStatusColor(estado) {
        const colors = {
            'En línea': 'bg-success',
            'Ausente': 'bg-warning text-dark',
            'Desconectado': 'bg-secondary'
        };
        return colors[estado] || 'bg-secondary';
    }

    /**
     * Hace scroll al final del chat
     */
    scrollToBottom() {
        const chatMessages = DOMUtils.$('#chatMessages');
        if (chatMessages) {
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 100);
        }
    }

    /**
     * Simula delay
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Cleanup
     */
    destroy() {
        if (window.medicalContact === this) {
            delete window.medicalContact;
        }
        console.log('🧹 Limpiando Contacto Médico');
    }
}