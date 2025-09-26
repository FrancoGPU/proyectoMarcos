// Sistema de cambio de tema
class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupToggleButton();
        this.forceEmojiConsistency(); // Aplicar consistencia de emojis al inicio

        // Observar cambios en el DOM para mantener consistencia de emojis
        this.setupEmojiObserver();
    }

    setupToggleButton() {
        const toggleButton = document.getElementById('themeToggle');
        if (toggleButton) {
            this.updateButtonIcon();
            toggleButton.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
        this.updateButtonIcon();
        this.forceEmojiConsistency(); // Forzar consistencia después del cambio
    }

    applyTheme(theme) {
        const bootstrapLink = document.querySelector('link[href*="bootstrap"]');

        if (theme === 'dark') {
            // Cambiar a tema oscuro Darkly
            if (bootstrapLink) {
                bootstrapLink.href = 'https://cdn.jsdelivr.net/npm/bootswatch@5.3.0/dist/darkly/bootstrap.min.css';
            }
            this.applyDarkStyles();
        } else {
            // Cambiar a tema claro estándar
            if (bootstrapLink) {
                bootstrapLink.href = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css';
            }
            this.applyLightStyles();
        }

        // Forzar consistencia de emojis después del cambio de tema
        this.forceEmojiConsistency();

        // Aplicar nuevamente después de un delay para asegurar que el CSS del tema se cargue
        setTimeout(() => this.forceEmojiConsistency(), 100);
    }

    applyDarkStyles() {
        document.body.classList.add('dark-theme');
        document.body.style.backgroundColor = '#222';
        document.body.style.color = '#e2e8f0';

        // Aplicar estilos oscuros a las cards (excepto stats-card y client-options)
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            if (!card.classList.contains('stats-card') && !card.closest('.client-options')) {
                card.style.backgroundColor = '#2d3748';
                card.style.color = '#e2e8f0';
                card.style.border = '1px solid #4a5568';
            }
        });

        // Estilos para login card
        const loginCard = document.querySelector('.login-card');
        if (loginCard) {
            loginCard.style.backgroundColor = '#2d3748';
            loginCard.style.color = '#e2e8f0';
            loginCard.style.border = '1px solid #4a5568';
        }

        // Estilos para inputs
        const inputs = document.querySelectorAll('.form-control');
        inputs.forEach(input => {
            input.style.backgroundColor = '#1a202c';
            input.style.borderColor = '#4a5568';
            input.style.color = '#e2e8f0';
            input.style.borderWidth = '1px';
        });

        const labels = document.querySelectorAll('.form-label');
        labels.forEach(label => {
            label.style.color = '#e2e8f0';
        });

        // Cambiar fondo del login container
        const loginContainer = document.querySelector('.login-container');
        if (loginContainer) {
            loginContainer.style.background = 'linear-gradient(135deg, #1a202c 0%, #2d3748 100%)';
        }
    }

    applyLightStyles() {
        document.body.classList.remove('dark-theme');
        document.body.style.backgroundColor = '#f8f9fa';
        document.body.style.color = '#212529';

        // Resetear estilos de cards (excepto las de opciones de cliente)
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            if (!card.classList.contains('stats-card') && !card.closest('.client-options')) {
                card.style.backgroundColor = '';
                card.style.color = '';
                card.style.border = '';
            }
        });

        // Resetear login card
        const loginCard = document.querySelector('.login-card');
        if (loginCard) {
            loginCard.style.backgroundColor = '';
            loginCard.style.color = '';
            loginCard.style.border = '';
        }

        // Aplicar estilos claros a inputs (bordes más visibles)
        const inputs = document.querySelectorAll('.form-control');
        inputs.forEach(input => {
            input.style.backgroundColor = '#ffffff';
            input.style.borderColor = '#6c757d';
            input.style.color = '#495057';
            input.style.borderWidth = '3px';
            input.style.borderRadius = '8px';
        });

        const labels = document.querySelectorAll('.form-label');
        labels.forEach(label => {
            label.style.color = '#343a40';
            label.style.fontWeight = '600';
            label.style.marginBottom = '0.5rem';
        });

        // Resetear fondo del login container
        const loginContainer = document.querySelector('.login-container');
        if (loginContainer) {
            loginContainer.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
    }

    updateButtonIcon() {
        const toggleButton = document.getElementById('themeToggle');
        if (toggleButton) {
            toggleButton.textContent = this.currentTheme === 'light' ? '🌙' : '☀️';
            // Mantener la clase específica para login si existe
            if (toggleButton.classList.contains('theme-toggle-login')) {
                // No cambiar la clase en login, solo el contenido
                return;
            }
            toggleButton.className = this.currentTheme === 'light' ? 'btn btn-outline-dark' : 'btn btn-outline-light';
        }
    }

    // Función para forzar consistencia de emojis
    forceEmojiConsistency() {
        const emojis = document.querySelectorAll('.emoji');
        emojis.forEach(emoji => {
            // Forzar estilos inline con unidades absolutas para máxima prioridad
            emoji.style.fontSize = '24px';
            emoji.style.width = '24px';
            emoji.style.height = '24px';
            emoji.style.display = 'inline-block';
            emoji.style.verticalAlign = 'middle';
            emoji.style.marginRight = '8px';
            emoji.style.lineHeight = '1';
            emoji.style.textAlign = 'center';
            emoji.style.flexShrink = '0';
        });

        // Para emojis en h1 específicamente
        const h1Emojis = document.querySelectorAll('h1 .emoji');
        h1Emojis.forEach(emoji => {
            emoji.style.fontSize = '32px';
            emoji.style.width = '32px';
            emoji.style.height = '32px';
        });

        // Aplicar estilos adicionales para prevenir cambios
        emojis.forEach(emoji => {
            emoji.style.setProperty('font-size', '24px', 'important');
            emoji.style.setProperty('width', '24px', 'important');
            emoji.style.setProperty('height', '24px', 'important');
        });

        h1Emojis.forEach(emoji => {
            emoji.style.setProperty('font-size', '32px', 'important');
            emoji.style.setProperty('width', '32px', 'important');
            emoji.style.setProperty('height', '32px', 'important');
        });
    }

    // Configurar observador para mantener consistencia de emojis
    setupEmojiObserver() {
        // Usar MutationObserver para detectar cambios que puedan afectar los emojis
        const observer = new MutationObserver((mutations) => {
            let shouldUpdate = false;
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    // Si cambió la clase del body (cambio de tema), actualizar emojis
                    if (mutation.target === document.body) {
                        shouldUpdate = true;
                    }
                }
            });
            if (shouldUpdate) {
                setTimeout(() => this.forceEmojiConsistency(), 50);
            }
        });

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });
    }
}

// Inicializar el theme manager cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new ThemeManager();
});