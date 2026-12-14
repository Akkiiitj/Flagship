import api from './baseApi';

class PatientService {
    async getAllPatients(page = 1, limit = 10, search = '') {
        const response = await api.get('/patients', {
            params: { page, limit, search }
        });
        return response.data;
    }

    async getPatientById(id) {
        const response = await api.get(`/patients/${id}`);
        return response.data;
    }

    async createPatient(patientData) {
        const response = await api.post('/patients', patientData);
        return response.data;
    }

    async updatePatient(id, patientData) {
        const response = await api.put(`/patients/${id}`, patientData);
        return response.data;
    }

    async deletePatient(id) {
        const response = await api.delete(`/patients/${id}`);
        return response.data;
    }

    async getPatientMedicalHistory(id) {
        const response = await api.get(`/patients/${id}/medical-history`);
        return response.data;
    }

    async getPatientAppointments(id) {
        const response = await api.get(`/patients/${id}/appointments`);
        return response.data;
    }
}

export const patientService = new PatientService(); 