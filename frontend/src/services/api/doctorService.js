import api from './baseApi';

class DoctorService {
    async getAllDoctors(page = 1, limit = 10, specialization = '', search = '') {
        const response = await api.get('/doctors', {
            params: { page, limit, specialization, search }
        });
        return response.data;
    }

    async getDoctorById(id) {
        const response = await api.get(`/doctors/${id}`);
        return response.data;
    }

    async createDoctor(doctorData) {
        const response = await api.post('/doctors', doctorData);
        return response.data;
    }

    async updateDoctor(id, doctorData) {
        const response = await api.put(`/doctors/${id}`, doctorData);
        return response.data;
    }

    async deleteDoctor(id) {
        const response = await api.delete(`/doctors/${id}`);
        return response.data;
    }

    async getDoctorSchedule(id) {
        const response = await api.get(`/doctors/${id}/schedule`);
        return response.data;
    }

    async getDoctorAppointments(id) {
        const response = await api.get(`/doctors/${id}/appointments`);
        return response.data;
    }

    async getDoctorSpecializations() {
        const response = await api.get('/doctors/specializations');
        return response.data;
    }
}

export const doctorService = new DoctorService(); 