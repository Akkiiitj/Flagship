import api from './baseApi';

class DashboardService {
    async getOverviewStats() {
        const response = await api.get('/dashboard/overview');
        return response.data;
    }

    async getAppointmentStats() {
        const response = await api.get('/dashboard/appointments');
        return response.data;
    }

    async getPatientStats() {
        const response = await api.get('/dashboard/patients');
        return response.data;
    }

    async getDoctorStats() {
        const response = await api.get('/dashboard/doctors');
        return response.data;
    }

    async getRevenueStats() {
        const response = await api.get('/dashboard/revenue');
        return response.data;
    }

    async getRecentActivities() {
        const response = await api.get('/dashboard/recent-activities');
        return response.data;
    }

    async getSystemHealth() {
        const response = await api.get('/dashboard/system-health');
        return response.data;
    }

    async getPerformanceMetrics() {
        const response = await api.get('/dashboard/performance');
        return response.data;
    }
}

export const dashboardService = new DashboardService(); 