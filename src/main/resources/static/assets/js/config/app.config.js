/**
 * Configuración global de la aplicación Clínica UTP
 * @version 1.0.0
 */

const AppConfig = {
    // Información de la aplicación
    app: {
        name: 'Clínica UTP',
        version: '1.0.0',
        description: 'Sistema de Gestión Clínica Universidad Tecnológica del Perú'
    },

    // URLs y endpoints
    api: {
        baseUrl: process.env.NODE_ENV === 'production' ? '/api' : '/api',
        endpoints: {
            auth: '/auth',
            patients: '/patients',
            appointments: '/appointments',
            medical_records: '/medical-records',
            doctors: '/doctors',
            admin: '/admin'
        }
    },

    // Configuración de UI
    ui: {
        theme: {
            default: 'light',
            options: ['light', 'dark']
        },
        animations: {
            duration: 300,
            easing: 'ease-in-out'
        },
        notifications: {
            duration: 5000,
            position: 'top-right'
        }
    },

    // Rutas de la aplicación
    routes: {
        home: '/',
        login: '/index.html',
        patient: {
            dashboard: '/pages/cliente.html',
            appointments: '/pages/citas.html',
            history: '/pages/historial.html',
            contact: '/pages/contacto.html'
        },
        admin: {
            dashboard: '/pages/admin.html'
        }
    },

    // Configuración de validación
    validation: {
        password: {
            minLength: 6,
            maxLength: 50
        },
        email: {
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },
        phone: {
            pattern: /^[\+]?[1-9][\d]{0,15}$/
        }
    },

    // Configuración de archivos
    files: {
        maxSize: 5 * 1024 * 1024, // 5MB
        allowedTypes: ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'],
        uploadPath: '/uploads'
    },

    // Datos mock para desarrollo
    mock: {
        enabled: true,
        delay: 500 // Simular latencia de red
    }
};

// Hacer disponible globalmente
if (typeof window !== 'undefined') {
    window.AppConfig = AppConfig;
}

// Para módulos ES6
export default AppConfig;