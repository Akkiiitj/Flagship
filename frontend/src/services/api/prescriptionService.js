import api from './baseApi';

class PrescriptionService {
    async getPrescriptions(page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const response = await api.get('/prescription', {
            params: { skip, limit }
        });
        return response.data;
    }
    

    async getPrescriptionById(id) {
        const response = await api.get(`/prescription/${id}`);
        return response.data;
    }

    async createPrescription(prescriptionData) {
        const response = await api.post('/prescription', prescriptionData);
        return response.data;
    }

    async updatePrescription(id, prescriptionData) {
        const response = await api.put(`/prescription/${id}`, prescriptionData);
        return response.data;
    }

    async deletePrescription(id) {
        const response = await api.delete(`/prescription/${id}`);
        return response.data;
    }

    async translatePrescription(text,sourceLanguage, targetLanguage) {
        const response = await api.post(`/ai/prescription/translate`, {
            line: text,
            source_lang: sourceLanguage,
            target_lang: targetLanguage
        });
        return response.data;
    }

    async getSupportedLanguages() {
        const response = await api.get('/prescriptions/supported-languages');
        return response.data;
    }

    async generateAIPrescription(patientData, symptoms) {
        const response = await api.post('/prescriptions/generate-ai', {
            patient_data: patientData,
            symptoms: symptoms
        });
        return response.data;
    }
}

export const prescriptionService = new PrescriptionService(); 