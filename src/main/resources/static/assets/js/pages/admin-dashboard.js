/**
 * Módulo específico del Dashboard de Administración
 * Maneja la funcionalidad específica de la página de administración
 */

import { DOMUtils } from '../utils/dom.utils.js';
import { Utils } from '../utils/general.utils.js';

export default class AdminDashboard {
    constructor() {
        this.authService = window.App?.services.auth;
        this.notificationService = window.App?.services.notification;
        this.userData = null;
        this.charts = {};
        this.datosSimulados = this.initMockData();
        
        this.init();
    }

    /**
     * Inicializa el dashboard de administración
     */
    async init() {
        console.log('⚙️ Inicializando Dashboard de Administración');
        
        try {
            // Obtener datos del usuario
            await this.loadUserData();
            
            // Verificar permisos de admin
            this.verifyAdminAccess();
            
            // Actualizar información de usuario
            this.updateUserInfo();
            
            // Cargar estadísticas
            await this.loadAdminStats();
            
            // Crear gráficos
            this.createCharts();
            
            // Cargar tablas de datos
            this.loadDataTables();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Mensaje de bienvenida
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('❌ Error al inicializar dashboard de admin:', error);
            this.notificationService?.error('Error al cargar el panel de administración');
        }
    }

    /**
     * Inicializa los datos simulados
     */
    initMockData() {
        return {
            pacientes: [
                { nombre: "Juan Pérez", condicion: "Hipertensión", edad: 45, especialidad: "Cardiología", id: 1 },
                { nombre: "María García", condicion: "Diabetes", edad: 38, especialidad: "Endocrinología", id: 2 },
                { nombre: "Carlos López", condicion: "Gripe", edad: 29, especialidad: "Medicina General", id: 3 },
                { nombre: "Ana Martínez", condicion: "Hipertensión", edad: 52, especialidad: "Cardiología", id: 4 },
                { nombre: "Luis Rodríguez", condicion: "Gripe", edad: 35, especialidad: "Medicina General", id: 5 },
                { nombre: "Carmen Sánchez", condicion: "Migraña", edad: 42, especialidad: "Neurología", id: 6 },
                { nombre: "Diego Torres", condicion: "Fractura", edad: 28, especialidad: "Traumatología", id: 7 }
            ],
            empleados: [
                { nombre: "Dr. Martínez", puesto: "Cardiólogo", activo: true, especialidad: "Cardiología", id: 1 },
                { nombre: "Dra. López", puesto: "Dermatóloga", activo: true, especialidad: "Dermatología", id: 2 },
                { nombre: "Enf. García", puesto: "Enfermera", activo: false, especialidad: "Enfermería", id: 3 },
                { nombre: "Dr. Sánchez", puesto: "Pediatra", activo: true, especialidad: "Pediatría", id: 4 },
                { nombre: "Enf. Morales", puesto: "Enfermero", activo: true, especialidad: "Enfermería", id: 5 },
                { nombre: "Dr. Rodríguez", puesto: "Neurólogo", activo: true, especialidad: "Neurología", id: 6 },
                { nombre: "Dra. Fernández", puesto: "Traumatóloga", activo: true, especialidad: "Traumatología", id: 7 }
            ],
            consultasPorEspecialidad: {
                "Cardiología": 45,
                "Medicina General": 38,
                "Pediatría": 32,
                "Dermatología": 28,
                "Neurología": 25,
                "Traumatología": 22,
                "Endocrinología": 20,
                "Enfermería": 18
            },
            estadisticas: {
                totalPacientes: 150,
                pacientesHoy: 12,
                citasPendientes: 28,
                empleadosActivos: 35,
                ingresosMes: 45000,
                satisfaccion: 4.8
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
     * Verifica que el usuario tenga permisos de administrador
     */
    verifyAdminAccess() {
        if (!this.userData || this.userData.role !== 'admin') {
            this.notificationService?.error('Acceso denegado: Se requieren permisos de administrador');
            setTimeout(() => {
                window.location.href = '/index.html';
            }, 2000);
            throw new Error('Permisos insuficientes');
        }
    }

    /**
     * Actualiza la información del usuario en la interfaz
     */
    updateUserInfo() {
        const userNameElement = DOMUtils.$('#userName');
        if (userNameElement && this.userData) {
            userNameElement.textContent = this.userData.name;
        }

        // Actualizar título de página
        const pageTitle = DOMUtils.$('h1');
        if (pageTitle) {
            pageTitle.innerHTML = `
                <i class="bi bi-speedometer2 text-primary me-2"></i>
                Panel de Administración
                <small class="text-muted">- ${this.userData.name}</small>
            `;
        }
    }

    /**
     * Carga las estadísticas del admin
     */
    async loadAdminStats() {
        try {
            await this.delay(300);

            // Actualizar contadores animados
            this.animateStatCounters();

            // Actualizar métricas en tiempo real
            this.updateRealTimeMetrics();

        } catch (error) {
            console.error('Error al cargar estadísticas:', error);
        }
    }

    /**
     * Anima los contadores de estadísticas
     */
    animateStatCounters() {
        const stats = this.datosSimulados.estadisticas;
        
        const counters = [
            { selector: '#totalPacientes', target: stats.totalPacientes, suffix: '' },
            { selector: '#pacientesHoy', target: stats.pacientesHoy, suffix: '' },
            { selector: '#citasPendientes', target: stats.citasPendientes, suffix: '' },
            { selector: '#empleadosActivos', target: stats.empleadosActivos, suffix: '' },
            { selector: '#ingresosMes', target: stats.ingresosMes, suffix: '', prefix: 'S/ ' },
            { selector: '#satisfaccion', target: stats.satisfaccion, suffix: '/5', decimals: 1 }
        ];

        counters.forEach((counter, index) => {
            const element = DOMUtils.$(counter.selector);
            if (element) {
                setTimeout(() => {
                    this.animateCounter(element, 0, counter.target, 1500, {
                        prefix: counter.prefix || '',
                        suffix: counter.suffix || '',
                        decimals: counter.decimals || 0
                    });
                }, index * 150);
            }
        });
    }

    /**
     * Anima un contador individual
     */
    animateCounter(element, start, end, duration, options = {}) {
        const { prefix = '', suffix = '', decimals = 0 } = options;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Función de easing
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = start + (end - start) * easeOut;
            
            const displayValue = decimals > 0 ? current.toFixed(decimals) : Math.round(current);
            element.textContent = `${prefix}${displayValue}${suffix}`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    /**
     * Actualiza métricas en tiempo real
     */
    updateRealTimeMetrics() {
        // Simular actualizaciones en tiempo real
        setInterval(() => {
            // Actualizar pacientes de hoy (puede variar)
            const pacientesHoyElement = DOMUtils.$('#pacientesHoy');
            if (pacientesHoyElement) {
                const currentValue = parseInt(pacientesHoyElement.textContent) || 0;
                const variation = Math.floor(Math.random() * 3) - 1; // -1, 0, o 1
                const newValue = Math.max(0, currentValue + variation);
                
                if (newValue !== currentValue) {
                    this.animateCounter(pacientesHoyElement, currentValue, newValue, 500);
                }
            }
        }, 30000); // Cada 30 segundos
    }

    /**
     * Crea los gráficos del dashboard
     */
    createCharts() {
        this.createSpecialtyChart();
        this.createActivityChart();
        this.createRevenueChart();
    }

    /**
     * Crea gráfico de consultas por especialidad
     */
    createSpecialtyChart() {
        const canvas = DOMUtils.$('#consultasPorEspecialidadChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const data = this.datosSimulados.consultasPorEspecialidad;
        
        // Configurar dimensiones
        canvas.width = canvas.offsetWidth;
        canvas.height = 300;

        // Limpiar canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Datos para el gráfico
        const labels = Object.keys(data);
        const values = Object.values(data);
        const maxValue = Math.max(...values);

        // Colores
        const colors = [
            '#007bff', '#28a745', '#ffc107', '#dc3545',
            '#17a2b8', '#6f42c1', '#fd7e14', '#20c997'
        ];

        // Configuración del gráfico
        const chartArea = {
            x: 60,
            y: 20,
            width: canvas.width - 100,
            height: canvas.height - 80
        };

        // Dibujar barras
        const barWidth = chartArea.width / labels.length - 10;
        
        labels.forEach((label, index) => {
            const value = values[index];
            const barHeight = (value / maxValue) * chartArea.height;
            const x = chartArea.x + index * (barWidth + 10);
            const y = chartArea.y + chartArea.height - barHeight;

            // Barra
            ctx.fillStyle = colors[index % colors.length];
            ctx.fillRect(x, y, barWidth, barHeight);

            // Valor encima de la barra
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(value, x + barWidth / 2, y - 5);

            // Etiqueta en el eje X
            ctx.save();
            ctx.translate(x + barWidth / 2, chartArea.y + chartArea.height + 15);
            ctx.rotate(-Math.PI / 4);
            ctx.textAlign = 'right';
            ctx.font = '10px Arial';
            ctx.fillText(label, 0, 0);
            ctx.restore();
        });

        // Título
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Consultas por Especialidad', canvas.width / 2, 15);

        this.charts.specialty = { canvas, data };
    }

    /**
     * Crea gráfico de actividad diaria
     */
    createActivityChart() {
        const canvas = DOMUtils.$('#actividadDiariaChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Datos simulados de actividad de los últimos 7 días
        const activityData = [25, 30, 28, 35, 32, 40, 38];
        const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

        canvas.width = canvas.offsetWidth;
        canvas.height = 200;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const chartArea = {
            x: 40,
            y: 20,
            width: canvas.width - 80,
            height: canvas.height - 60
        };

        const maxValue = Math.max(...activityData);
        
        // Dibujar línea de actividad
        ctx.beginPath();
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = 3;

        activityData.forEach((value, index) => {
            const x = chartArea.x + (index * chartArea.width) / (activityData.length - 1);
            const y = chartArea.y + chartArea.height - (value / maxValue) * chartArea.height;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

            // Puntos
            ctx.fillStyle = '#007bff';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();

            // Etiquetas
            ctx.fillStyle = '#666';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(days[index], x, chartArea.y + chartArea.height + 20);
            ctx.fillText(value, x, y - 10);
        });

        ctx.stroke();

        // Título
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Actividad Diaria', canvas.width / 2, 15);

        this.charts.activity = { canvas, data: activityData };
    }

    /**
     * Crea gráfico de ingresos
     */
    createRevenueChart() {
        const canvas = DOMUtils.$('#ingresosMensualesChart');
        if (!canvas) return;

        // Datos simulados de ingresos mensuales
        const revenueData = [30000, 35000, 32000, 40000, 38000, 45000];
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];

        this.drawBarChart(canvas, revenueData, months, 'Ingresos Mensuales (S/)', '#28a745');
        this.charts.revenue = { canvas, data: revenueData };
    }

    /**
     * Función genérica para dibujar gráficos de barras
     */
    drawBarChart(canvas, data, labels, title, color) {
        const ctx = canvas.getContext('2d');
        
        canvas.width = canvas.offsetWidth;
        canvas.height = 250;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const chartArea = {
            x: 60,
            y: 30,
            width: canvas.width - 100,
            height: canvas.height - 80
        };

        const maxValue = Math.max(...data);
        const barWidth = chartArea.width / labels.length - 15;

        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartArea.height;
            const x = chartArea.x + index * (barWidth + 15);
            const y = chartArea.y + chartArea.height - barHeight;

            // Barra con gradiente
            const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, color + '80');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);

            // Valor
            ctx.fillStyle = '#333';
            ctx.font = '11px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.formatCurrency(value), x + barWidth / 2, y - 5);

            // Etiqueta
            ctx.fillText(labels[index], x + barWidth / 2, chartArea.y + chartArea.height + 20);
        });

        // Título
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(title, canvas.width / 2, 20);
    }

    /**
     * Carga las tablas de datos
     */
    loadDataTables() {
        this.loadPatientsTable();
        this.loadEmployeesTable();
    }

    /**
     * Carga la tabla de pacientes
     */
    loadPatientsTable() {
        const tableBody = DOMUtils.$('#pacientesTableBody');
        if (!tableBody) return;

        const pacientesHTML = this.datosSimulados.pacientes.map((paciente, index) => `
            <tr class="fade-in-up" style="animation-delay: ${index * 0.1}s">
                <td>
                    <div class="d-flex align-items-center">
                        <div class="user-avatar bg-primary text-white me-2">
                            ${paciente.nombre.charAt(0)}
                        </div>
                        <strong>${paciente.nombre}</strong>
                    </div>
                </td>
                <td>${paciente.edad} años</td>
                <td>
                    <span class="badge bg-info">${paciente.especialidad}</span>
                </td>
                <td>${paciente.condicion}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="window.adminDashboard.viewPatient(${paciente.id})">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="window.adminDashboard.editPatient(${paciente.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        tableBody.innerHTML = pacientesHTML;
    }

    /**
     * Carga la tabla de empleados
     */
    loadEmployeesTable() {
        const tableBody = DOMUtils.$('#empleadosTableBody');
        if (!tableBody) return;

        const empleadosHTML = this.datosSimulados.empleados.map((empleado, index) => `
            <tr class="fade-in-up" style="animation-delay: ${index * 0.1}s">
                <td>
                    <div class="d-flex align-items-center">
                        <div class="user-avatar bg-success text-white me-2">
                            ${empleado.nombre.charAt(0)}
                        </div>
                        <strong>${empleado.nombre}</strong>
                    </div>
                </td>
                <td>${empleado.puesto}</td>
                <td>
                    <span class="badge bg-secondary">${empleado.especialidad}</span>
                </td>
                <td>
                    <span class="badge ${empleado.activo ? 'bg-success' : 'bg-danger'}">
                        ${empleado.activo ? 'Activo' : 'Inactivo'}
                    </span>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="window.adminDashboard.viewEmployee(${empleado.id})">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="window.adminDashboard.editEmployee(${empleado.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-${empleado.activo ? 'warning' : 'success'}" 
                                onclick="window.adminDashboard.toggleEmployeeStatus(${empleado.id})">
                            <i class="bi bi-${empleado.activo ? 'pause' : 'play'}"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        tableBody.innerHTML = empleadosHTML;
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Refresh de datos
        const refreshBtn = DOMUtils.$('#refreshData');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshDashboard());
        }

        // Filtros de tabla
        const searchInput = DOMUtils.$('#searchPatients');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.filterPatients(e.target.value);
            }, 300));
        }

        // Auto-refresh cada 2 minutos
        setInterval(() => {
            this.updateRealTimeMetrics();
        }, 2 * 60 * 1000);

        // Hacer métodos disponibles globalmente para los botones
        window.adminDashboard = this;
    }

    /**
     * Métodos para gestión de pacientes
     */
    viewPatient(id) {
        const paciente = this.datosSimulados.pacientes.find(p => p.id === id);
        if (paciente) {
            this.notificationService?.info(`Viendo detalles de ${paciente.nombre}`);
        }
    }

    editPatient(id) {
        const paciente = this.datosSimulados.pacientes.find(p => p.id === id);
        if (paciente) {
            this.notificationService?.info(`Editando ${paciente.nombre}`);
        }
    }

    /**
     * Métodos para gestión de empleados
     */
    viewEmployee(id) {
        const empleado = this.datosSimulados.empleados.find(e => e.id === id);
        if (empleado) {
            this.notificationService?.info(`Viendo detalles de ${empleado.nombre}`);
        }
    }

    editEmployee(id) {
        const empleado = this.datosSimulados.empleados.find(e => e.id === id);
        if (empleado) {
            this.notificationService?.info(`Editando ${empleado.nombre}`);
        }
    }

    toggleEmployeeStatus(id) {
        const empleado = this.datosSimulados.empleados.find(e => e.id === id);
        if (empleado) {
            empleado.activo = !empleado.activo;
            this.notificationService?.success(
                `${empleado.nombre} ${empleado.activo ? 'activado' : 'desactivado'}`
            );
            this.loadEmployeesTable();
        }
    }

    /**
     * Filtra pacientes por nombre
     */
    filterPatients(query) {
        const rows = DOMUtils.$$('#pacientesTableBody tr');
        const searchTerm = query.toLowerCase();

        rows.forEach(row => {
            const name = row.querySelector('strong')?.textContent.toLowerCase() || '';
            const visible = name.includes(searchTerm);
            row.style.display = visible ? '' : 'none';
        });
    }

    /**
     * Refresca todo el dashboard
     */
    async refreshDashboard() {
        try {
            this.notificationService?.info('Actualizando dashboard...');
            
            await this.loadAdminStats();
            this.createCharts();
            this.loadDataTables();
            
            this.notificationService?.success('Dashboard actualizado');
            
        } catch (error) {
            console.error('Error al actualizar dashboard:', error);
            this.notificationService?.error('Error al actualizar los datos');
        }
    }

    /**
     * Muestra mensaje de bienvenida
     */
    showWelcomeMessage() {
        if (!this.userData) return;

        setTimeout(() => {
            this.notificationService?.success(
                `Panel de administración cargado correctamente. Bienvenido, ${this.userData.name}.`,
                { duration: 3000 }
            );
        }, 1000);
    }

    /**
     * Formatea moneda
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: 'PEN',
            minimumFractionDigits: 0
        }).format(amount);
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
        // Limpiar referencias globales
        if (window.adminDashboard === this) {
            delete window.adminDashboard;
        }
        console.log('🧹 Limpiando Dashboard de Administración');
    }
}