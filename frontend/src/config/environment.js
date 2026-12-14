const env = process.env.REACT_APP_ENV || 'development';

const config = {
    development: {
        API_BASE_URL: '/api',
        APP_NAME: 'Healthcare Management System',
        VERSION: '1.0.0',
        DEBUG: true,
        LOG_LEVEL: 'debug'
    },
    staging: {
        API_BASE_URL: 'https://staging-api.healthcare.com',
        APP_NAME: 'Healthcare Management System',
        VERSION: '1.0.0',
        DEBUG: true,
        LOG_LEVEL: 'info'
    },
    production: {
        API_BASE_URL: 'https://api.healthcare.com',
        APP_NAME: 'Healthcare Management System',
        VERSION: '1.0.0',
        DEBUG: false,
        LOG_LEVEL: 'error'
    }
};

export const environment = config[env];
export const isDevelopment = env === 'development';
export const isProduction = env === 'production';
export const isStaging = env === 'staging';

// Common constants
export const API_ENDPOINTS = {
    PATIENTS: '/patients',
    DOCTORS: '/doctors',
    APPOINTMENTS: '/appointments',
    PRESCRIPTIONS: '/prescriptions',
    MEDICAL_RECORDS: '/medical-records',
    LOGS: '/logs',
    AUTH: '/auth'
};

export const PAGINATION = {
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 100
};

export const DATE_FORMATS = {
    DISPLAY: 'dd/MM/yyyy',
    API: 'yyyy-MM-dd',
    DATETIME: 'dd/MM/yyyy HH:mm'
};

export const ROLES = {
    ADMIN: 'admin',
    DOCTOR: 'doctor',
    PATIENT: 'patient',
    STAFF: 'staff'
};

export const APPOINTMENT_STATUS = {
    SCHEDULED: 'scheduled',
    CONFIRMED: 'confirmed',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed'
};

export const PRESCRIPTION_STATUS = {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled'
};

export const LOG_LEVELS = {
    ERROR: 'error',
    WARN: 'warn',
    INFO: 'info',
    DEBUG: 'debug'
}; 