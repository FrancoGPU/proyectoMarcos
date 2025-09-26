/**
 * Utilidades Generales - Funciones de propósito general
 */

export const Utils = {
    /**
     * Formatea una fecha
     * @param {Date|string} date - Fecha a formatear
     * @param {string} format - Formato de salida
     * @returns {string} Fecha formateada
     */
    formatDate(date, format = 'dd/mm/yyyy') {
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';

        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');

        const formats = {
            'dd/mm/yyyy': `${day}/${month}/${year}`,
            'mm/dd/yyyy': `${month}/${day}/${year}`,
            'yyyy-mm-dd': `${year}-${month}-${day}`,
            'dd/mm/yyyy hh:mm': `${day}/${month}/${year} ${hours}:${minutes}`,
            'relative': this.getRelativeTime(d)
        };

        return formats[format] || formats['dd/mm/yyyy'];
    },

    /**
     * Obtiene tiempo relativo (hace X minutos, horas, etc.)
     * @param {Date} date - Fecha a convertir
     * @returns {string} Tiempo relativo
     */
    getRelativeTime(date) {
        const now = new Date();
        const diff = now - date;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (seconds < 60) return 'hace unos segundos';
        if (minutes < 60) return `hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
        if (hours < 24) return `hace ${hours} hora${hours > 1 ? 's' : ''}`;
        if (days < 7) return `hace ${days} día${days > 1 ? 's' : ''}`;
        
        return this.formatDate(date);
    },

    /**
     * Genera un ID único
     * @param {string} prefix - Prefijo opcional
     * @returns {string} ID único
     */
    generateId(prefix = '') {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `${prefix}${prefix ? '_' : ''}${timestamp}_${random}`;
    },

    /**
     * Capitaliza la primera letra de una cadena
     * @param {string} str - Cadena a capitalizar
     * @returns {string} Cadena capitalizada
     */
    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },

    /**
     * Capitaliza cada palabra en una cadena
     * @param {string} str - Cadena a capitalizar
     * @returns {string} Cadena con palabras capitalizadas
     */
    capitalizeWords(str) {
        if (!str) return '';
        return str.split(' ')
                  .map(word => this.capitalize(word))
                  .join(' ');
    },

    /**
     * Trunca una cadena
     * @param {string} str - Cadena a truncar
     * @param {number} length - Longitud máxima
     * @param {string} suffix - Sufijo para cadenas truncadas
     * @returns {string} Cadena truncada
     */
    truncate(str, length = 50, suffix = '...') {
        if (!str || str.length <= length) return str;
        return str.substring(0, length) + suffix;
    },

    /**
     * Limpia una cadena de caracteres especiales
     * @param {string} str - Cadena a limpiar
     * @returns {string} Cadena limpia
     */
    sanitize(str) {
        if (!str) return '';
        return str.replace(/[<>\"'&]/g, function(match) {
            const escapeMap = {
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#x27;',
                '&': '&amp;'
            };
            return escapeMap[match];
        });
    },

    /**
     * Debounce para funciones
     * @param {Function} func - Función a aplicar debounce
     * @param {number} wait - Tiempo de espera en ms
     * @returns {Function} Función con debounce
     */
    debounce(func, wait = 300) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle para funciones
     * @param {Function} func - Función a aplicar throttle
     * @param {number} limit - Límite de tiempo en ms
     * @returns {Function} Función con throttle
     */
    throttle(func, limit = 300) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Copia texto al portapapeles
     * @param {string} text - Texto a copiar
     * @returns {Promise<boolean>} Promesa que resuelve si se copió exitosamente
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback para navegadores más antiguos
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (fallbackErr) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    },

    /**
     * Descarga un archivo
     * @param {string} data - Datos del archivo
     * @param {string} filename - Nombre del archivo
     * @param {string} type - Tipo MIME del archivo
     */
    downloadFile(data, filename, type = 'text/plain') {
        const blob = new Blob([data], { type });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    },

    /**
     * Convierte un objeto a query string
     * @param {Object} params - Parámetros a convertir
     * @returns {string} Query string
     */
    objectToQueryString(params) {
        return Object.keys(params)
            .filter(key => params[key] !== null && params[key] !== undefined)
            .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
            .join('&');
    },

    /**
     * Convierte query string a objeto
     * @param {string} queryString - Query string a convertir
     * @returns {Object} Objeto con parámetros
     */
    queryStringToObject(queryString) {
        const params = {};
        const pairs = (queryString.startsWith('?') ? queryString.slice(1) : queryString).split('&');
        
        pairs.forEach(pair => {
            const [key, value] = pair.split('=');
            if (key) {
                params[decodeURIComponent(key)] = decodeURIComponent(value || '');
            }
        });
        
        return params;
    },

    /**
     * Almacena datos en localStorage de forma segura
     * @param {string} key - Clave de almacenamiento
     * @param {*} value - Valor a almacenar
     * @returns {boolean} Si se almacenó exitosamente
     */
    setLocalStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (err) {
            console.warn('Error al guardar en localStorage:', err);
            return false;
        }
    },

    /**
     * Obtiene datos de localStorage de forma segura
     * @param {string} key - Clave de almacenamiento
     * @param {*} defaultValue - Valor por defecto
     * @returns {*} Valor almacenado o valor por defecto
     */
    getLocalStorage(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (err) {
            console.warn('Error al obtener de localStorage:', err);
            return defaultValue;
        }
    }
};