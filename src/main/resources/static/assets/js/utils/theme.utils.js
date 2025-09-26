/**
 * Utilidad para la gestión de temas (claro/oscuro)
 * Maneja el cambio de temas, persistencia en localStorage y estilos dinámicos
 */

import { DOMUtils } from './dom.utils.js';

export class ThemeUtils {
    constructor() {
        this.currentTheme = localStorage.getItem('clinica-theme') || 'light';
        this.observers = [];
        this.isInitialized = false;
    }

    /**
     * Inicializa el sistema de temas
     */
    init() {
        if (this.isInitialized) return;
        
        console.log('🎨 Inicializando sistema de temas...');
        
        // Aplicar tema guardado
        this.applyTheme(this.currentTheme);
        
        // Configurar botón de alternancia
        this.setupToggleButton();
        
        // Configurar observadores
        this.setupObservers();
        
        this.isInitialized = true;
        console.log(`✅ Tema ${this.currentTheme} aplicado`);
    }

    /**
     * Configura el botón de alternancia de tema
     */
    setupToggleButton() {
        const toggleButton = DOMUtils.$('#themeToggle');
        if (toggleButton) {
            this.updateButtonIcon(toggleButton);
            
            toggleButton.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
    }

    /**
     * Alterna entre tema claro y oscuro
     */
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.currentTheme);
        localStorage.setItem('clinica-theme', this.currentTheme);
        
        const toggleButton = DOMUtils.$('#themeToggle');
        if (toggleButton) {
            this.updateButtonIcon(toggleButton);
        }
        
        // Notificar cambio de tema a los observadores
        this.notifyObservers(this.currentTheme);
        
        console.log(`🎨 Tema cambiado a: ${this.currentTheme}`);
    }

    /**
     * Aplica el tema especificado
     */
    applyTheme(theme) {
        const body = document.body;
        const bootstrapLink = DOMUtils.$('link[href*="bootstrap"]');

        if (theme === 'dark') {
            // Aplicar tema oscuro
            if (bootstrapLink) {
                bootstrapLink.href = 'https://cdn.jsdelivr.net/npm/bootswatch@5.3.0/dist/darkly/bootstrap.min.css';
            }
            
            body.classList.add('dark-theme');
            body.classList.remove('light-theme');
            
            this.applyDarkStyles();
        } else {
            // Aplicar tema claro
            if (bootstrapLink) {
                bootstrapLink.href = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css';
            }
            
            body.classList.add('light-theme');
            body.classList.remove('dark-theme');
            
            this.applyLightStyles();
        }

        // Establecer variable CSS global
        document.documentElement.style.setProperty('--current-theme', theme);
        
        // Ajustes específicos después de un delay para asegurar carga del CSS
        setTimeout(() => {
            this.applyThemeSpecificAdjustments(theme);
        }, 100);
    }

    /**
     * Aplica estilos específicos del tema oscuro
     */
    applyDarkStyles() {
        const body = document.body;
        
        // Estilos base del body
        body.style.backgroundColor = '#1a1a1a';
        body.style.color = '#e2e8f0';

        // Estilos para cards generales (excluyendo stats-cards)
        const cards = DOMUtils.$$('.card:not(.stats-card):not(.client-option-card)');
        cards.forEach(card => {
            card.style.backgroundColor = '#2d3748';
            card.style.color = '#e2e8f0';
            card.style.border = '1px solid #4a5568';
            card.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)';
        });

        // Estilos para formularios
        this.applyDarkFormStyles();
        
        // Estilos para navegación
        this.applyDarkNavigationStyles();
        
        // Estilos para tablas
        this.applyDarkTableStyles();
    }

    /**
     * Aplica estilos específicos del tema claro
     */
    applyLightStyles() {
        const body = document.body;
        
        // Estilos base del body
        body.style.backgroundColor = '#f8f9fa';
        body.style.color = '#212529';
        
        // Resetear estilos de cards
        const cards = DOMUtils.$$('.card:not(.stats-card):not(.client-option-card)');
        cards.forEach(card => {
            card.style.backgroundColor = '#ffffff';
            card.style.color = '#212529';
            card.style.border = '1px solid #e9ecef';
            card.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
        });

        // Estilos para formularios
        this.applyLightFormStyles();
        
        // Estilos para navegación
        this.applyLightNavigationStyles();
        
        // Estilos para tablas
        this.applyLightTableStyles();
    }

    /**
     * Aplica estilos de formulario para tema oscuro
     */
    applyDarkFormStyles() {
        const inputs = DOMUtils.$$('.form-control, .form-select');
        inputs.forEach(input => {
            input.style.backgroundColor = '#1a202c';
            input.style.borderColor = '#4a5568';
            input.style.color = '#e2e8f0';
        });

        const labels = DOMUtils.$$('.form-label');
        labels.forEach(label => {
            label.style.color = '#e2e8f0';
        });
    }

    /**
     * Aplica estilos de formulario para tema claro
     */
    applyLightFormStyles() {
        const inputs = DOMUtils.$$('.form-control, .form-select');
        inputs.forEach(input => {
            input.style.backgroundColor = '#ffffff';
            input.style.borderColor = '#ced4da';
            input.style.color = '#495057';
        });

        const labels = DOMUtils.$$('.form-label');
        labels.forEach(label => {
            label.style.color = '#495057';
        });
    }

    /**
     * Aplica estilos de navegación para tema oscuro
     */
    applyDarkNavigationStyles() {
        const breadcrumbs = DOMUtils.$$('.breadcrumb');
        breadcrumbs.forEach(breadcrumb => {
            breadcrumb.style.backgroundColor = '#2d3748';
        });
    }

    /**
     * Aplica estilos de navegación para tema claro
     */
    applyLightNavigationStyles() {
        const breadcrumbs = DOMUtils.$$('.breadcrumb');
        breadcrumbs.forEach(breadcrumb => {
            breadcrumb.style.backgroundColor = '#e9ecef';
        });
    }

    /**
     * Aplica estilos de tabla para tema oscuro
     */
    applyDarkTableStyles() {
        const tables = DOMUtils.$$('.table');
        tables.forEach(table => {
            table.style.color = '#e2e8f0';
        });

        const tableHeaders = DOMUtils.$$('.table th');
        tableHeaders.forEach(th => {
            th.style.backgroundColor = '#374151';
            th.style.color = '#f9fafb';
            th.style.borderColor = '#4a5568';
        });
    }

    /**
     * Aplica estilos de tabla para tema claro
     */
    applyLightTableStyles() {
        const tables = DOMUtils.$$('.table');
        tables.forEach(table => {
            table.style.color = '#212529';
        });

        const tableHeaders = DOMUtils.$$('.table th');
        tableHeaders.forEach(th => {
            th.style.backgroundColor = '#f8f9fa';
            th.style.color = '#495057';
            th.style.borderColor = '#dee2e6';
        });
    }

    /**
     * Aplica ajustes específicos del tema
     */
    applyThemeSpecificAdjustments(theme) {
        // Ajustes para componentes específicos que podrían necesitar estilos adicionales
        if (theme === 'dark') {
            // Ajustes específicos para tema oscuro
            const modals = DOMUtils.$$('.modal-content');
            modals.forEach(modal => {
                modal.style.backgroundColor = '#2d3748';
                modal.style.color = '#e2e8f0';
                modal.style.border = '1px solid #4a5568';
            });
        } else {
            // Ajustes específicos para tema claro
            const modals = DOMUtils.$$('.modal-content');
            modals.forEach(modal => {
                modal.style.backgroundColor = '#ffffff';
                modal.style.color = '#212529';
                modal.style.border = '1px solid #e9ecef';
            });
        }
    }

    /**
     * Actualiza el icono del botón de alternancia
     */
    updateButtonIcon(button) {
        const icon = button.querySelector('i');
        if (icon) {
            icon.className = this.currentTheme === 'light' ? 'bi bi-moon' : 'bi bi-sun';
        } else {
            // Fallback para botones sin icono
            button.innerHTML = this.currentTheme === 'light' ? '<i class="bi bi-moon"></i>' : '<i class="bi bi-sun"></i>';
        }
        
        // Tooltip para accesibilidad
        button.title = this.currentTheme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro';
    }

    /**
     * Configura observadores para cambios en el DOM
     */
    setupObservers() {
        // Observar cambios en elementos que puedan necesitar ajustes de tema
        const observer = new MutationObserver((mutations) => {
            let shouldReapply = false;
            
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    // Se agregaron nuevos elementos al DOM
                    shouldReapply = true;
                }
            });
            
            if (shouldReapply) {
                // Reaplica estilos a los nuevos elementos
                setTimeout(() => {
                    this.applyThemeSpecificAdjustments(this.currentTheme);
                }, 50);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    /**
     * Obtiene el tema actual
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * Establece un tema específico
     */
    setTheme(theme) {
        if (theme !== 'light' && theme !== 'dark') {
            console.warn('Tema no válido. Use "light" o "dark"');
            return;
        }
        
        this.currentTheme = theme;
        this.applyTheme(theme);
        localStorage.setItem('clinica-theme', theme);
        
        const toggleButton = DOMUtils.$('#themeToggle');
        if (toggleButton) {
            this.updateButtonIcon(toggleButton);
        }
    }

    /**
     * Verifica si es tema oscuro
     */
    isDarkTheme() {
        return this.currentTheme === 'dark';
    }

    /**
     * Verifica si es tema claro
     */
    isLightTheme() {
        return this.currentTheme === 'light';
    }

    /**
     * Registra un observador para cambios de tema
     */
    addThemeObserver(callback) {
        if (typeof callback === 'function') {
            this.observers.push(callback);
        }
    }

    /**
     * Elimina un observador de tema
     */
    removeThemeObserver(callback) {
        this.observers = this.observers.filter(obs => obs !== callback);
    }

    /**
     * Notifica a los observadores sobre cambios de tema
     */
    notifyObservers(theme) {
        this.observers.forEach(callback => {
            try {
                callback(theme);
            } catch (error) {
                console.error('Error en observador de tema:', error);
            }
        });
    }

    /**
     * Cleanup
     */
    destroy() {
        this.observers = [];
        this.isInitialized = false;
        console.log('🧹 Limpiando sistema de temas');
    }
}

// Crear instancia singleton
export const themeUtils = new ThemeUtils();