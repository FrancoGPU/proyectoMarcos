/**
 * Módulo específico para Historial Médico
 * Maneja la visualización, filtrado y búsqueda del historial médico del paciente
 */

import { DOMUtils } from '../utils/dom.utils.js';
import { Utils } from '../utils/general.utils.js';

export default class MedicalHistory {
    constructor() {
        this.authService = window.App?.services.auth;
        this.notificationService = window.App?.services.notification;
        this.userData = null;
        this.consultations = this.initConsultations();
        this.filters = {
            year: '',
            specialty: '',
            searchTerm: ''
        };
        
        this.init();
    }

    /**
     * Inicializa el módulo de historial médico
     */
    async init() {
        console.log('📋 Inicializando Historial Médico');
        
        try {
            // Obtener datos del usuario
            await this.loadUserData();
            
            // Configurar filtros
            this.setupFilters();
            
            // Configurar búsqueda
            this.setupSearch();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Cargar historial inicial
            await this.loadMedicalHistory();
            
            console.log('✅ Historial médico inicializado');
            
        } catch (error) {
            console.error('❌ Error al inicializar historial médico:', error);
            this.notificationService?.error('Error al cargar el historial médico');
        }
    }

    /**
     * Inicializa las consultas de ejemplo
     */
    initConsultations() {
        return {
            1: {
                id: 1,
                fecha: "8 de Octubre, 2024",
                fechaCorta: "08/10/2024",
                year: "2024",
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
                proximaConsulta: "Octubre 2025 (control anual)",
                tipo: "consulta"
            },
            2: {
                id: 2,
                fecha: "15 de Septiembre, 2024",
                fechaCorta: "15/09/2024",
                year: "2024",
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
                proximaConsulta: "15 de Enero, 2025",
                tipo: "control"
            },
            3: {
                id: 3,
                fecha: "2 de Agosto, 2024",
                fechaCorta: "02/08/2024",
                year: "2024",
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
                proximaConsulta: "Agosto 2025 (chequeo anual)",
                tipo: "preventivo"
            },
            4: {
                id: 4,
                fecha: "20 de Noviembre, 2023",
                fechaCorta: "20/11/2023",
                year: "2023",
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
                proximaConsulta: "Noviembre 2024 (vacunación anual)",
                tipo: "vacunacion"
            },
            5: {
                id: 5,
                fecha: "10 de Julio, 2023",
                fechaCorta: "10/07/2023",
                year: "2023",
                medico: "Dra. Patricia Jiménez",
                especialidad: "Ginecología",
                consultorio: "402",
                duracion: "35 minutos",
                peso: "67.5 kg",
                altura: "165 cm",
                presion: "120/78 mmHg",
                temperatura: "36.1°C",
                frecuencia: "75 bpm",
                motivo: "Control ginecológico rutinario anual.",
                examen: "Examen ginecológico completo sin alteraciones. Citología cervical tomada.",
                diagnostico: "Control ginecológico normal. Sin hallazgos patológicos.",
                tratamiento: "Continuar con controles anuales. Resultado de citología en una semana.",
                proximaConsulta: "Julio 2024 (control anual)",
                tipo: "control"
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
     * Configura los filtros del historial
     */
    setupFilters() {
        const filtroAno = DOMUtils.$('#filtroAno');
        const filtroEspecialidad = DOMUtils.$('#filtroEspecialidad');

        if (filtroAno) {
            filtroAno.addEventListener('change', () => this.filterHistory());
        }
        if (filtroEspecialidad) {
            filtroEspecialidad.addEventListener('change', () => this.filterHistory());
        }
    }

    /**
     * Configura la búsqueda en historial
     */
    setupSearch() {
        const buscarInput = DOMUtils.$('#buscarHistorial');
        if (buscarInput) {
            buscarInput.addEventListener('input', Utils.debounce((e) => {
                this.searchInHistory(e.target.value);
            }, 300));
        }
    }

    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Hacer métodos disponibles globalmente para los botones
        window.medicalHistory = this;
    }

    /**
     * Carga el historial médico
     */
    async loadMedicalHistory() {
        try {
            // Simular carga de datos
            await this.delay(500);
            
            this.renderMedicalHistory();
            this.updateHistoryStats();
            
        } catch (error) {
            console.error('Error al cargar historial:', error);
            this.notificationService?.error('Error al cargar el historial médico');
        }
    }

    /**
     * Renderiza el historial médico
     */
    renderMedicalHistory() {
        const timeline = DOMUtils.$('#medicalTimeline');
        if (!timeline) return;

        const sortedConsultations = Object.values(this.consultations)
            .sort((a, b) => new Date(b.fechaCorta.split('/').reverse().join('-')) - new Date(a.fechaCorta.split('/').reverse().join('-')));

        const historyHTML = sortedConsultations.map((consultation, index) => `
            <div class="timeline-item fade-in-up" 
                 data-year="${consultation.year}" 
                 data-especialidad="${consultation.especialidad.toLowerCase().replace(' ', '-')}"
                 style="animation-delay: ${index * 0.1}s">
                <div class="timeline-marker ${this.getConsultationTypeColor(consultation.tipo)}">
                    <i class="bi ${this.getConsultationIcon(consultation.tipo)}"></i>
                </div>
                <div class="timeline-content">
                    <div class="card">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <div>
                                    <h6 class="card-title mb-1">${consultation.especialidad}</h6>
                                    <p class="card-subtitle text-muted mb-2">${consultation.medico}</p>
                                </div>
                                <div class="text-end">
                                    <small class="text-muted">${consultation.fecha}</small>
                                    <br>
                                    <span class="badge bg-${this.getConsultationTypeColor(consultation.tipo)} rounded-pill">
                                        ${this.getConsultationTypeText(consultation.tipo)}
                                    </span>
                                </div>
                            </div>
                            
                            <div class="consultation-summary">
                                <p class="mb-2"><strong>Motivo:</strong> ${this.truncateText(consultation.motivo, 100)}</p>
                                <p class="mb-3"><strong>Diagnóstico:</strong> ${this.truncateText(consultation.diagnostico, 100)}</p>
                            </div>
                            
                            <div class="consultation-actions">
                                <button class="btn btn-outline-primary btn-sm" 
                                        onclick="window.medicalHistory.viewDetails(${consultation.id})">
                                    <i class="bi bi-eye me-1"></i>Ver Detalles
                                </button>
                                <button class="btn btn-outline-success btn-sm" 
                                        onclick="window.medicalHistory.downloadResults(${consultation.id})">
                                    <i class="bi bi-download me-1"></i>Descargar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        timeline.innerHTML = historyHTML;
    }

    /**
     * Actualiza estadísticas del historial
     */
    updateHistoryStats() {
        const totalConsultas = Object.keys(this.consultations).length;
        const consultasEsteAno = Object.values(this.consultations)
            .filter(c => c.year === '2024').length;
        const ultimaConsulta = Object.values(this.consultations)
            .sort((a, b) => new Date(b.fechaCorta.split('/').reverse().join('-')) - new Date(a.fechaCorta.split('/').reverse().join('-')))[0];

        // Actualizar elementos de estadísticas si existen
        const totalElement = DOMUtils.$('#totalConsultas');
        const anoElement = DOMUtils.$('#consultasAno');
        const ultimaElement = DOMUtils.$('#ultimaConsulta');

        if (totalElement) totalElement.textContent = totalConsultas;
        if (anoElement) anoElement.textContent = consultasEsteAno;
        if (ultimaElement) ultimaElement.textContent = ultimaConsulta?.fechaCorta || 'N/A';
    }

    /**
     * Filtra historial por año y especialidad
     */
    filterHistory() {
        const filtroAno = DOMUtils.$('#filtroAno')?.value || '';
        const filtroEspecialidad = DOMUtils.$('#filtroEspecialidad')?.value || '';
        
        this.filters.year = filtroAno;
        this.filters.specialty = filtroEspecialidad;
        
        const items = DOMUtils.$$('.timeline-item');
        
        items.forEach(item => {
            let show = true;
            
            // Filtro por año
            if (filtroAno && item.dataset.year !== filtroAno) {
                show = false;
            }
            
            // Filtro por especialidad
            if (filtroEspecialidad && item.dataset.especialidad !== filtroEspecialidad) {
                show = false;
            }
            
            // Mostrar u ocultar item
            item.style.display = show ? 'flex' : 'none';
        });

        this.updateFilterCounter();
    }

    /**
     * Busca en el historial
     */
    searchInHistory(searchTerm) {
        this.filters.searchTerm = searchTerm.toLowerCase();
        const items = DOMUtils.$$('.timeline-item');
        
        items.forEach(item => {
            const content = item.textContent.toLowerCase();
            const matches = content.includes(this.filters.searchTerm);
            item.style.display = matches ? 'flex' : 'none';
        });

        this.updateFilterCounter();
    }

    /**
     * Actualiza contador de elementos filtrados
     */
    updateFilterCounter() {
        const visibleItems = DOMUtils.$$('.timeline-item[style*="flex"], .timeline-item:not([style*="none"])');
        const counter = DOMUtils.$('#historyCounter');
        
        if (counter) {
            counter.textContent = `${visibleItems.length} consulta(s) encontrada(s)`;
        }
    }

    /**
     * Ver detalles de una consulta
     */
    viewDetails(consultaId) {
        const consultation = this.consultations[consultaId];
        if (!consultation) return;

        const modal = new bootstrap.Modal(DOMUtils.$('#detallesModal'));
        const content = DOMUtils.$('#detallesContent');
        
        if (content) {
            content.innerHTML = this.generateDetailsHTML(consultation);
        }
        
        modal.show();
    }

    /**
     * Genera HTML para los detalles de la consulta
     */
    generateDetailsHTML(consultation) {
        return `
            <div class="row">
                <div class="col-md-6">
                    <h6><i class="bi bi-calendar3 text-primary me-2"></i>Información de la Consulta</h6>
                    <table class="table table-borderless table-sm">
                        <tr><td><strong>Fecha:</strong></td><td>${consultation.fecha}</td></tr>
                        <tr><td><strong>Médico:</strong></td><td>${consultation.medico}</td></tr>
                        <tr><td><strong>Especialidad:</strong></td><td>${consultation.especialidad}</td></tr>
                        <tr><td><strong>Consultorio:</strong></td><td>${consultation.consultorio}</td></tr>
                        <tr><td><strong>Duración:</strong></td><td>${consultation.duracion}</td></tr>
                    </table>
                </div>
                <div class="col-md-6">
                    <h6><i class="bi bi-person text-success me-2"></i>Datos del Paciente</h6>
                    <table class="table table-borderless table-sm">
                        <tr><td><strong>Peso:</strong></td><td>${consultation.peso}</td></tr>
                        <tr><td><strong>Altura:</strong></td><td>${consultation.altura}</td></tr>
                        <tr><td><strong>Presión:</strong></td><td>${consultation.presion}</td></tr>
                        <tr><td><strong>Temperatura:</strong></td><td>${consultation.temperatura}</td></tr>
                        <tr><td><strong>Frecuencia cardíaca:</strong></td><td>${consultation.frecuencia}</td></tr>
                    </table>
                </div>
            </div>
            <hr>
            <div class="row">
                <div class="col-12">
                    <h6><i class="bi bi-chat-text text-info me-2"></i>Motivo de Consulta</h6>
                    <p class="bg-light p-3 rounded">${consultation.motivo}</p>
                    
                    <h6><i class="bi bi-search text-warning me-2"></i>Examen Físico</h6>
                    <p class="bg-light p-3 rounded">${consultation.examen}</p>
                    
                    <h6><i class="bi bi-clipboard-pulse text-danger me-2"></i>Diagnóstico</h6>
                    <p class="bg-light p-3 rounded">${consultation.diagnostico}</p>
                    
                    <h6><i class="bi bi-capsule text-primary me-2"></i>Tratamiento y Recomendaciones</h6>
                    <p class="bg-light p-3 rounded">${consultation.tratamiento}</p>
                    
                    ${consultation.examenes ? `
                    <h6><i class="bi bi-clipboard-data text-success me-2"></i>Exámenes Solicitados</h6>
                    <ul class="list-group list-group-flush">
                        ${consultation.examenes.map(examen => `<li class="list-group-item"><i class="bi bi-check-circle text-success me-2"></i>${examen}</li>`).join('')}
                    </ul>
                    ` : ''}
                    
                    ${consultation.proximaConsulta ? `
                    <h6 class="mt-3"><i class="bi bi-calendar-plus text-info me-2"></i>Próxima Consulta</h6>
                    <div class="alert alert-info">
                        <strong>${consultation.proximaConsulta}</strong>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    /**
     * Descarga resultados de consulta
     */
    downloadResults(consultaId) {
        const consultation = this.consultations[consultaId];
        if (!consultation) return;

        this.notificationService?.info('Generando archivo PDF...');
        
        // Simular descarga
        setTimeout(() => {
            this.notificationService?.success(`Archivo "Consulta_${consultation.fechaCorta.replace(/\//g, '-')}.pdf" descargado exitosamente`);
        }, 2000);
    }

    /**
     * Imprime detalles de consulta
     */
    printDetails() {
        const content = DOMUtils.$('#detallesContent');
        if (!content) return;

        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <html>
                <head>
                    <title>Detalles de Consulta - Clínica UTP</title>
                    <style>
                        body { 
                            font-family: Arial, sans-serif; 
                            margin: 20px; 
                            line-height: 1.5;
                        }
                        .table { 
                            width: 100%; 
                            border-collapse: collapse; 
                            margin-bottom: 20px;
                        }
                        .table td { 
                            padding: 8px; 
                            border-bottom: 1px solid #eee; 
                        }
                        h6 { 
                            color: #0d6efd; 
                            margin-top: 20px; 
                            margin-bottom: 10px;
                        }
                        .bg-light {
                            background-color: #f8f9fa !important;
                            padding: 10px !important;
                            border-radius: 5px !important;
                            margin-bottom: 15px !important;
                        }
                        .list-group-item {
                            padding: 5px 0;
                            border: none;
                        }
                        @media print {
                            body { margin: 0; }
                        }
                    </style>
                </head>
                <body>
                    <h2>🏥 Clínica UTP - Detalles de Consulta</h2>
                    <hr>
                    ${content.innerHTML}
                </body>
            </html>
        `);
        
        printWindow.document.close();
        setTimeout(() => {
            printWindow.print();
        }, 250);
    }

    /**
     * Obtiene el color según el tipo de consulta
     */
    getConsultationTypeColor(tipo) {
        const colors = {
            'consulta': 'primary',
            'control': 'success',
            'preventivo': 'info',
            'vacunacion': 'warning',
            'emergencia': 'danger'
        };
        return colors[tipo] || 'secondary';
    }

    /**
     * Obtiene el icono según el tipo de consulta
     */
    getConsultationIcon(tipo) {
        const icons = {
            'consulta': 'bi-chat-dots',
            'control': 'bi-clipboard-check',
            'preventivo': 'bi-shield-check',
            'vacunacion': 'bi-bandaid',
            'emergencia': 'bi-exclamation-triangle'
        };
        return icons[tipo] || 'bi-file-medical';
    }

    /**
     * Obtiene el texto según el tipo de consulta
     */
    getConsultationTypeText(tipo) {
        const texts = {
            'consulta': 'Consulta',
            'control': 'Control',
            'preventivo': 'Preventivo',
            'vacunacion': 'Vacunación',
            'emergencia': 'Emergencia'
        };
        return texts[tipo] || 'Consulta';
    }

    /**
     * Trunca texto a una longitud específica
     */
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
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
        if (window.medicalHistory === this) {
            delete window.medicalHistory;
        }
        console.log('🧹 Limpiando Historial Médico');
    }
}