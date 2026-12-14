import api from './baseApi';

class LogService {
    async getLogs(page = 1, limit = 10, filters = {}) {
        const response = await api.get('/logs/', {
            params: { page, limit, ...filters }
        });
        return response.data;
    }

    async getLogById(id) {
        const response = await api.get(`/logs/${id}`);
        return response.data;
    }

    async updateLogStatus(id, status, assignedTo) {
        const response = await api.patch(`/logs/${id}/status`, {
            status,
            assigned_to: assignedTo
        });
        return response.data;
    }

    async addResolutionNotes(id, notes) {
        const response = await api.patch(`/logs/${id}/notes`, {
            notes
        });
        return response.data;
    }

    async getLogStats() {
        const response = await api.get('/logs/stats/summary');
        return response.data;
    }

    async getLogsByDateRange(startDate, endDate) {
        const response = await api.get('/logs/date-range', {
            params: { start_date: startDate, end_date: endDate }
        });
        return response.data;
    }

    async getLogsBySource(source) {
        const response = await api.get('/logs/source', {
            params: { source }
        });
        return response.data;
    }

    async getLogsByPriority(priority) {
        const response = await api.get('/logs/priority', {
            params: { priority }
        });
        return response.data;
    }
}

export const logService = new LogService(); 
