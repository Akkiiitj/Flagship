import axios from 'axios';

class Logger {
    constructor() {
        this.apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000';
    }

    async log(level, message, extra = {}) {
        const logData = {
            timestamp: new Date().toISOString(),
            level,
            message,
            extra: {
                ...extra,
                userAgent: navigator.userAgent,
                url: window.location.href,
                path: window.location.pathname,
            }
        };

        try {
            // Log to console
            console.log(JSON.stringify(logData));

            // Send to backend
            await axios.post(`${this.apiUrl}/logs`, logData);
        } catch (error) {
            console.error('Failed to log:', error);
        }
    }

    info(message, extra = {}) {
        return this.log('INFO', message, extra);
    }

    error(message, extra = {}) {
        return this.log('ERROR', message, extra);
    }

    warning(message, extra = {}) {
        return this.log('WARNING', message, extra);
    }

    debug(message, extra = {}) {
        return this.log('DEBUG', message, extra);
    }
}

export const logger = new Logger(); 