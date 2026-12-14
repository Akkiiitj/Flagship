import axios from 'axios';
import { logger } from '../services/logger';

const loggerMiddleware = (config) => {
    const startTime = new Date().getTime();

    // Log request
    logger.info('API Request', {
        method: config.method,
        url: config.url,
        headers: config.headers,
        data: config.data,
    });

    return config;
};

const loggerResponseMiddleware = (response) => {
    const endTime = new Date().getTime();
    const duration = endTime - response.config.metadata.startTime;

    // Log response
    logger.info('API Response', {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
        duration: `${duration}ms`,
    });

    return response;
};

const loggerErrorMiddleware = (error) => {
    const endTime = new Date().getTime();
    const duration = endTime - error.config.metadata.startTime;

    // Log error
    logger.error('API Error', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        message: error.message,
        stack: error.stack,
        duration: `${duration}ms`,
    });

    return Promise.reject(error);
};

// Add interceptors to axios
axios.interceptors.request.use(loggerMiddleware);
axios.interceptors.response.use(loggerResponseMiddleware, loggerErrorMiddleware);

export default loggerMiddleware; 