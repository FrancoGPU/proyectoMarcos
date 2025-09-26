/**
 * Módulo específico del Dashboard del Cliente
 * Maneja la funcionalidad específica de la página del cliente
 */

import { DOMUtils } from '../utils/dom.utils.js';
import { Utils } from '../utils/general.utils.js';

export default class PatientDashboard {
    constructor() {
        this.authService = window.App?.services.auth;
        this.notificationService = window.App?.services.notification;
        this.userData = null;
        this.stats = {
            nextAppointments: 0,
            totalConsultations: 0,
            unreadMessages: 0
        };
        
        this.init();
    }

    /**
     * Inicializa el dashboard del cliente
     */
    async init() {
        console.log('👤 Inicializando Dashboard del Cliente');
        
        try {
            // Obtener datos del usuario
            await this.loadUserData();
            
            // Actualizar información de usuario
            this.updateUserInfo();
            
            // Cargar estadísticas
            await this.loadStats();
            
            // Cargar actividad reciente
            await this.loadRecentActivity();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Mostrar mensaje de bienvenida
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('❌ Error al inicializar dashboard del cliente:', error);
            this.notificationService?.error('Error al cargar el dashboard');
        }
    }

    /**
     * Carga los datos del usuario
     */
    async loadUserData() {
        // Obtener usuario desde el servicio de autenticación
        this.userData = this.authService?.getCurrentUser();
        
        if (!this.userData) {
            throw new Error('No se pudo obtener los datos del usuario');
        }

        // Simular carga de datos adicionales del usuario
        await this.delay(300);
        
        // Datos adicionales simulados
        this.userData.additionalInfo = {
            lastVisit: new Date(2024, 8, 20, 10, 30), // 20 Sep 2024, 10:30 AM
            memberSince: new Date(2023, 5, 15),
            totalVisits: 12,
            preferredDoctor: 'Dr. María García'
        };
    }

    /**
     * Actualiza la información del usuario en la interfaz
     */
    updateUserInfo() {
        const userNameElement = DOMUtils.$('#userName');
        if (userNameElement && this.userData) {
            userNameElement.textContent = this.userData.name;
        }

        // Actualizar última visita
        const lastVisitElement = DOMUtils.$('#lastVisit');
        if (lastVisitElement && this.userData.additionalInfo) {
            const lastVisit = Utils.formatDate(this.userData.additionalInfo.lastVisit, 'dd/mm/yyyy hh:mm');
            lastVisitElement.textContent = lastVisit;
        }
    }

    /**
     * Carga las estadísticas del dashboard
     */
    async loadStats() {
        try {
            // Simular carga de estadísticas desde el servidor
            await this.delay(500);
            
            // Estadísticas simuladas
            this.stats = {
                nextAppointments: 2,
                totalConsultations: 8,
                unreadMessages: 1
            };

            // Actualizar UI con animación
            this.animateStats();
            
        } catch (error) {
            console.error('Error al cargar estadísticas:', error);
        }
    }

    /**
     * Anima las estadísticas con números incrementales
     */
    animateStats() {
        const counters = [
            { element: DOMUtils.$('#nextAppointments'), target: this.stats.nextAppointments },
            { element: DOMUtils.$('#totalConsultations'), target: this.stats.totalConsultations },
            { element: DOMUtils.$('#unreadMessages'), target: this.stats.unreadMessages }
        ];

        counters.forEach(({ element, target }, index) => {
            if (element) {
                setTimeout(() => {
                    this.animateNumber(element, 0, target, 1000);
                }, index * 200);
            }
        });
    }

    /**
     * Anima un número desde start hasta end
     */
    animateNumber(element, start, end, duration) {
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Función de easing
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (end - start) * easeOut);
            
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    /**
     * Carga la actividad reciente
     */
    async loadRecentActivity() {
        try {
            await this.delay(400);
            
            // Actividad simulada
            const activities = [
                {
                    type: 'appointment',
                    icon: 'bi-calendar-check',
                    iconColor: 'bg-primary',
                    title: 'Cita programada',
                    description: 'Consulta con Dr. María García programada para el 28 de septiembre',
                    time: new Date(Date.now() - 2 * 60 * 60 * 1000) // Hace 2 horas
                },
                {
                    type: 'message',
                    icon: 'bi-chat-dots',
                    iconColor: 'bg-info',
                    title: 'Nuevo mensaje',
                    description: 'Respuesta del Dr. García sobre tu consulta',
                    time: new Date(Date.now() - 4 * 60 * 60 * 1000) // Hace 4 horas
                },
                {
                    type: 'result',
                    icon: 'bi-file-medical',
                    iconColor: 'bg-success',
                    title: 'Resultados disponibles',
                    description: 'Los resultados de tus análisis de sangre están listos',
                    time: new Date(Date.now() - 24 * 60 * 60 * 1000) // Hace 1 día
                },
                {
                    type: 'appointment_completed',
                    icon: 'bi-check-circle',
                    iconColor: 'bg-success',
                    title: 'Consulta completada',
                    description: 'Consulta del 20 de septiembre finalizada',
                    time: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // Hace 5 días
                }
            ];

            this.renderActivity(activities);
            
        } catch (error) {
            console.error('Error al cargar actividad reciente:', error);
        }
    }

    /**
     * Renderiza la actividad reciente
     */
    renderActivity(activities) {
        const activityContainer = DOMUtils.$('#recentActivity');
        if (!activityContainer) return;

        const activityHTML = activities.map(activity => `
            <div class="timeline-item fade-in-up">
                <div class="timeline-marker ${activity.iconColor}">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="timeline-content">
                    <h6 class="timeline-title">${activity.title}</h6>
                    <p class="timeline-description">${activity.description}</p>
                    <small class="timeline-date">
                        <i class="bi bi-clock me-1"></i>
                        ${Utils.formatDate(activity.time, 'relative')}
                    </small>
                </div>
            </div>
        `).join('');

        activityContainer.innerHTML = activityHTML;

        // Aplicar animación escalonada
        const items = activityContainer.querySelectorAll('.timeline-item');
        items.forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
        });
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Refresh de estadísticas
        const refreshBtn = DOMUtils.$('#refreshStats');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', async () => {
                await this.loadStats();
                this.notificationService?.success('Estadísticas actualizadas');
            });
        }

        // Enlaces de navegación con tracking
        const navLinks = DOMUtils.$$('a[href^="/pages/"]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const page = e.target.href.split('/').pop().replace('.html', '');
                this.trackNavigation(page);
            });
        });

        // Auto-refresh cada 5 minutos
        setInterval(() => {
            this.loadStats();
        }, 5 * 60 * 1000);
    }

    /**
     * Muestra mensaje de bienvenida personalizado
     */
    showWelcomeMessage() {
        if (!this.userData) return;

        const currentHour = new Date().getHours();
        let greeting = 'Buenos días';
        
        if (currentHour >= 12 && currentHour < 18) {
            greeting = 'Buenas tardes';
        } else if (currentHour >= 18) {
            greeting = 'Buenas noches';
        }

        // Mostrar solo si es la primera visita del día
        const lastWelcome = Utils.getLocalStorage('lastWelcome');
        const today = new Date().toDateString();
        
        if (lastWelcome !== today) {
            setTimeout(() => {
                this.notificationService?.info(
                    `${greeting}, ${this.userData.name}! Bienvenido de vuelta.`,
                    { duration: 4000 }
                );
                Utils.setLocalStorage('lastWelcome', today);
            }, 1000);
        }
    }

    /**
     * Hace tracking de navegación para analytics
     */
    trackNavigation(page) {
        console.log(`📊 Navegación: ${page}`);
        // Aquí se podría enviar a un servicio de analytics
    }

    /**
     * Recarga los datos del dashboard
     */
    async refresh() {
        try {
            this.notificationService?.info('Actualizando dashboard...');
            
            await this.loadStats();
            await this.loadRecentActivity();
            
            this.notificationService?.success('Dashboard actualizado');
            
        } catch (error) {
            console.error('Error al actualizar dashboard:', error);
            this.notificationService?.error('Error al actualizar los datos');
        }
    }

    /**
     * Obtiene un resumen rápido del estado del paciente
     */
    getQuickSummary() {
        return {
            user: this.userData?.name,
            nextAppointments: this.stats.nextAppointments,
            unreadMessages: this.stats.unreadMessages,
            lastVisit: this.userData?.additionalInfo?.lastVisit
        };
    }

    /**
     * Simula delay para llamadas asíncronas
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Cleanup al destruir el módulo
     */
    destroy() {
        // Limpiar event listeners si es necesario
        console.log('🧹 Limpiando Dashboard del Cliente');
    }
}