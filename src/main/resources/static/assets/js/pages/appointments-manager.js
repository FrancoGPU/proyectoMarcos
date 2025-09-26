/**
 * Módulo específico para la gestión de Citas
 * Maneja el agendamiento, filtrado y gestión de citas médicas
 */

import { DOMUtils } from '../utils/dom.utils.js';
import { Utils } from '../utils/general.utils.js';

export default class AppointmentsManager {
    constructor() {
        this.authService = window.App?.services.auth;
        this.notificationService = window.App?.services.notification;
        this.userData = null;
        this.specialties = this.initSpecialties();
        this.filters = {
            estado: '',
            medico: '',
            fecha: ''
        };
        
        this.init();
    }

    /**
     * Inicializa el gestor de citas
     */
    async init() {
        console.log('📅 Inicializando Gestor de Citas');
        
        try {
            // Obtener datos del usuario
            await this.loadUserData();
            
            // Configurar filtros
            this.setupFilters();
            
            // Configurar especialidades y médicos
            this.setupSpecialties();
            
            // Establecer fecha mínima
            this.setMinimumDate();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Cargar citas existentes
            await this.loadAppointments();
            
            console.log('✅ Gestor de citas inicializado');
            
        } catch (error) {
            console.error('❌ Error al inicializar gestor de citas:', error);
            this.notificationService?.error('Error al cargar el sistema de citas');
        }
    }

    /**
     * Inicializa las especialidades y médicos
     */
    initSpecialties() {
        return {
            'cardiologia': {
                name: 'Cardiología',
                doctors: [
                    { value: 'dr-martinez', text: 'Dr. Martínez', specialty: 'Cardiología' },
                    { value: 'dra-rodriguez', text: 'Dra. Rodríguez', specialty: 'Cardiología' }
                ]
            },
            'dermatologia': {
                name: 'Dermatología',
                doctors: [
                    { value: 'dra-lopez', text: 'Dra. López', specialty: 'Dermatología' },
                    { value: 'dr-sanchez', text: 'Dr. Sánchez', specialty: 'Dermatología' }
                ]
            },
            'medicina-general': {
                name: 'Medicina General',
                doctors: [
                    { value: 'dr-garcia', text: 'Dr. García', specialty: 'Medicina General' },
                    { value: 'dra-morales', text: 'Dra. Morales', specialty: 'Medicina General' }
                ]
            },
            'pediatria': {
                name: 'Pediatría',
                doctors: [
                    { value: 'dra-fernandez', text: 'Dra. Fernández', specialty: 'Pediatría' },
                    { value: 'dr-torres', text: 'Dr. Torres', specialty: 'Pediatría' }
                ]
            },
            'ginecologia': {
                name: 'Ginecología',
                doctors: [
                    { value: 'dra-jimenez', text: 'Dra. Jiménez', specialty: 'Ginecología' },
                    { value: 'dra-castro', text: 'Dra. Castro', specialty: 'Ginecología' }
                ]
            },
            'neurologia': {
                name: 'Neurología',
                doctors: [
                    { value: 'dr-ramirez', text: 'Dr. Ramírez', specialty: 'Neurología' },
                    { value: 'dra-valencia', text: 'Dra. Valencia', specialty: 'Neurología' }
                ]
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
     * Configura los filtros de citas
     */
    setupFilters() {
        const filtroEstado = DOMUtils.$('#filtroEstado');
        const filtroMedico = DOMUtils.$('#filtroMedico');
        const filtroFecha = DOMUtils.$('#filtroFecha');

        if (filtroEstado) {
            filtroEstado.addEventListener('change', () => this.filterAppointments());
        }
        if (filtroMedico) {
            filtroMedico.addEventListener('change', () => this.filterAppointments());
        }
        if (filtroFecha) {
            filtroFecha.addEventListener('change', () => this.filterAppointments());
        }
    }

    /**
     * Configura especialidades y médicos
     */
    setupSpecialties() {
        const especialidadSelect = DOMUtils.$('#especialidad');
        const medicoSelect = DOMUtils.$('#medico');
        
        if (especialidadSelect && medicoSelect) {
            especialidadSelect.addEventListener('change', (e) => {
                const especialidad = e.target.value;
                this.loadDoctors(especialidad, medicoSelect);
            });
        }
    }

    /**
     * Carga médicos según especialidad
     */
    loadDoctors(specialtyKey, doctorSelect) {
        // Limpiar opciones anteriores
        doctorSelect.innerHTML = '<option value="">Seleccionar médico</option>';
        
        // Agregar médicos de la especialidad seleccionada
        if (this.specialties[specialtyKey]) {
            const doctors = this.specialties[specialtyKey].doctors;
            
            doctors.forEach(doctor => {
                const option = DOMUtils.createElement('option', {
                    value: doctor.value,
                    textContent: doctor.text
                });
                doctorSelect.appendChild(option);
            });
        }
    }

    /**
     * Establece fecha mínima (hoy)
     */
    setMinimumDate() {
        const fechaInput = DOMUtils.$('#fechaCita');
        if (fechaInput) {
            const today = new Date();
            const minDate = today.toISOString().split('T')[0];
            fechaInput.min = minDate;
        }
    }

    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Botón agendar cita
        const agendarBtn = DOMUtils.$('#agendarCitaBtn');
        if (agendarBtn) {
            agendarBtn.addEventListener('click', () => this.scheduleAppointment());
        }

        // Hacer métodos disponibles globalmente para los botones
        window.appointmentsManager = this;
    }

    /**
     * Filtra citas según criterios seleccionados
     */
    filterAppointments() {
        const filtroEstado = DOMUtils.$('#filtroEstado')?.value || '';
        const filtroMedico = DOMUtils.$('#filtroMedico')?.value || '';
        const filtroFecha = DOMUtils.$('#filtroFecha')?.value || '';
        
        this.filters = { estado: filtroEstado, medico: filtroMedico, fecha: filtroFecha };
        
        const citas = DOMUtils.$$('#listaCitas .appointment-card');
        
        citas.forEach(cita => {
            let show = true;
            
            // Filtro por estado
            if (filtroEstado && cita.dataset.estado !== filtroEstado) {
                show = false;
            }
            
            // Filtro por médico
            if (filtroMedico && cita.dataset.medico !== filtroMedico) {
                show = false;
            }
            
            // Filtro por fecha
            if (filtroFecha && cita.dataset.fecha !== filtroFecha) {
                show = false;
            }
            
            // Mostrar u ocultar cita
            cita.style.display = show ? 'block' : 'none';
        });

        // Actualizar contador
        this.updateAppointmentCounter();
    }

    /**
     * Actualiza contador de citas visibles
     */
    updateAppointmentCounter() {
        const visibleAppointments = DOMUtils.$$('#listaCitas .appointment-card[style*="block"], #listaCitas .appointment-card:not([style*="none"])');
        const counter = DOMUtils.$('#appointmentCounter');
        
        if (counter) {
            counter.textContent = `${visibleAppointments.length} cita(s) encontrada(s)`;
        }
    }

    /**
     * Carga las citas del usuario
     */
    async loadAppointments() {
        try {
            // Simular carga de datos
            await this.delay(500);
            
            // En una aplicación real, esto vendría del servidor
            const mockAppointments = this.generateMockAppointments();
            this.renderAppointments(mockAppointments);
            
        } catch (error) {
            console.error('Error al cargar citas:', error);
            this.notificationService?.error('Error al cargar las citas');
        }
    }

    /**
     * Genera citas simuladas
     */
    generateMockAppointments() {
        const states = ['confirmada', 'pendiente', 'completada', 'cancelada'];
        const appointments = [];
        
        for (let i = 0; i < 8; i++) {
            const specialtyKeys = Object.keys(this.specialties);
            const randomSpecialty = specialtyKeys[Math.floor(Math.random() * specialtyKeys.length)];
            const specialty = this.specialties[randomSpecialty];
            const randomDoctor = specialty.doctors[Math.floor(Math.random() * specialty.doctors.length)];
            
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + Math.floor(Math.random() * 30));
            
            appointments.push({
                id: i + 1,
                specialty: specialty.name,
                doctor: randomDoctor.text,
                doctorValue: randomDoctor.value,
                date: futureDate.toISOString().split('T')[0],
                time: `${Math.floor(Math.random() * 8) + 9}:${['00', '30'][Math.floor(Math.random() * 2)]}`,
                state: states[Math.floor(Math.random() * states.length)],
                reason: `Consulta de ${specialty.name.toLowerCase()}`
            });
        }
        
        return appointments.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    /**
     * Renderiza las citas en la interfaz
     */
    renderAppointments(appointments) {
        const container = DOMUtils.$('#listaCitas');
        if (!container) return;

        const appointmentsHTML = appointments.map((appointment, index) => `
            <div class="col-12 appointment-card fade-in-up" 
                 data-estado="${appointment.state}" 
                 data-medico="${appointment.doctorValue}"
                 data-fecha="${appointment.date}"
                 style="animation-delay: ${index * 0.1}s">
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-3">
                                <div class="d-flex align-items-center">
                                    <div class="appointment-icon bg-primary text-white me-3">
                                        <i class="bi bi-calendar-heart"></i>
                                    </div>
                                    <div>
                                        <h6 class="mb-0">${appointment.specialty}</h6>
                                        <small class="text-muted">${appointment.doctor}</small>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="text-center">
                                    <i class="bi bi-calendar3 text-muted"></i>
                                    <div class="fw-bold">${this.formatDate(appointment.date)}</div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="text-center">
                                    <i class="bi bi-clock text-muted"></i>
                                    <div class="fw-bold">${appointment.time}</div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <span class="badge bg-${this.getStateColor(appointment.state)} rounded-pill">
                                    ${this.getStateText(appointment.state)}
                                </span>
                            </div>
                            <div class="col-md-3">
                                <div class="btn-group btn-group-sm">
                                    ${this.renderAppointmentActions(appointment)}
                                </div>
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-12">
                                <small class="text-muted">
                                    <strong>Motivo:</strong> ${appointment.reason}
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = appointmentsHTML;
        this.updateAppointmentCounter();
    }

    /**
     * Renderiza acciones según el estado de la cita
     */
    renderAppointmentActions(appointment) {
        switch (appointment.state) {
            case 'confirmada':
                return `
                    <button class="btn btn-outline-warning" onclick="window.appointmentsManager.rescheduleAppointment(${appointment.id})">
                        <i class="bi bi-arrow-repeat"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="window.appointmentsManager.cancelAppointment(${appointment.id})">
                        <i class="bi bi-x-circle"></i>
                    </button>
                `;
            case 'pendiente':
                return `
                    <button class="btn btn-outline-success" onclick="window.appointmentsManager.confirmAppointment(${appointment.id})">
                        <i class="bi bi-check-circle"></i>
                    </button>
                    <button class="btn btn-outline-warning" onclick="window.appointmentsManager.rescheduleAppointment(${appointment.id})">
                        <i class="bi bi-arrow-repeat"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="window.appointmentsManager.cancelAppointment(${appointment.id})">
                        <i class="bi bi-x-circle"></i>
                    </button>
                `;
            case 'completada':
                return `
                    <button class="btn btn-outline-primary" onclick="window.appointmentsManager.viewResults(${appointment.id})">
                        <i class="bi bi-file-medical"></i>
                    </button>
                `;
            case 'cancelada':
                return `
                    <button class="btn btn-outline-secondary" onclick="window.appointmentsManager.rescheduleAppointment(${appointment.id})">
                        <i class="bi bi-arrow-repeat"></i> Reagendar
                    </button>
                `;
            default:
                return '';
        }
    }

    /**
     * Agenda nueva cita
     */
    async scheduleAppointment() {
        const form = DOMUtils.$('#formNuevaCita');
        if (!form) return;

        // Validar formulario
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        // Obtener datos del formulario
        const formData = new FormData(form);
        const appointmentData = {
            especialidad: formData.get('especialidad'),
            medico: formData.get('medico'),
            fecha: formData.get('fechaCita'),
            hora: formData.get('horaCita'),
            motivo: formData.get('motivoCita')
        };

        try {
            // Mostrar loading
            this.notificationService?.info('Procesando solicitud...');
            
            // Simular proceso de agendamiento
            await this.delay(1500);
            
            // Cerrar modal
            const modal = bootstrap.Modal.getInstance(DOMUtils.$('#nuevaCitaModal'));
            if (modal) modal.hide();
            
            // Limpiar formulario
            form.reset();
            form.classList.remove('was-validated');
            
            // Mostrar confirmación
            this.notificationService?.success('¡Cita agendada exitosamente!');
            
            // Recargar lista de citas
            await this.loadAppointments();
            
        } catch (error) {
            console.error('Error al agendar cita:', error);
            this.notificationService?.error('Error al agendar la cita. Por favor, intente nuevamente.');
        }
    }

    /**
     * Confirma una cita pendiente
     */
    confirmAppointment(appointmentId) {
        this.notificationService?.success(`Cita #${appointmentId} confirmada exitosamente`);
        // Aquí se actualizaría el estado en el servidor
        this.loadAppointments();
    }

    /**
     * Reprograma una cita
     */
    rescheduleAppointment(appointmentId) {
        this.notificationService?.info('Función de reprogramación en desarrollo');
        // Aquí se abriría un modal para reprogramar
    }

    /**
     * Cancela una cita
     */
    cancelAppointment(appointmentId) {
        if (confirm('¿Está seguro que desea cancelar esta cita?')) {
            this.notificationService?.success('Cita cancelada exitosamente');
            // Aquí se actualizaría el estado en el servidor
            this.loadAppointments();
        }
    }

    /**
     * Ver resultados de cita completada
     */
    viewResults(appointmentId) {
        this.notificationService?.info('Redirigiendo a resultados...');
        // Aquí se abriría una página con los resultados de la cita
    }

    /**
     * Obtiene el color del badge según el estado
     */
    getStateColor(state) {
        const colors = {
            'confirmada': 'success',
            'pendiente': 'warning',
            'completada': 'primary',
            'cancelada': 'danger'
        };
        return colors[state] || 'secondary';
    }

    /**
     * Obtiene el texto del estado
     */
    getStateText(state) {
        const texts = {
            'confirmada': 'Confirmada',
            'pendiente': 'Pendiente',
            'completada': 'Completada',
            'cancelada': 'Cancelada'
        };
        return texts[state] || 'Desconocido';
    }

    /**
     * Formatea fecha para mostrar
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit'
        });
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
        if (window.appointmentsManager === this) {
            delete window.appointmentsManager;
        }
        console.log('🧹 Limpiando Gestor de Citas');
    }
}