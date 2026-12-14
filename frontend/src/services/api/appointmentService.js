import api from './baseApi';

class AppointmentService {
  /**
   * Get filtered and paginated list of appointments
   * @param {number} skip - Number of items to skip
   * @param {number} limit - Max items to return
   * @param {number|null} patient_id - Filter by patient ID
   * @param {number|null} doctor_id - Filter by doctor ID
   * @param {string|null} start_date - Filter start date (YYYY-MM-DD)
   * @param {string|null} end_date - Filter end date (YYYY-MM-DD)
   * @param {string|null} status - Filter by status
   * @returns {Promise<Array>} - Array of appointments
   */
  async getAppointments(skip = 0, limit = 10, filters = {}) {
    // Build query string manually to match Swagger expectation
    const queryParams = new URLSearchParams({
        skip,
        limit,
        ...(filters.patient_id && { patient_id: filters.patient_id }),
        ...(filters.doctor_id && { doctor_id: filters.doctor_id }),
        ...(filters.status && { status: filters.status }),
        ...(filters.start_date && { start_date: filters.start_date }),
        ...(filters.end_date && { end_date: filters.end_date })
    });

    const response = await api.get(`/appointments?${queryParams.toString()}`);
    return response.data;
}


  /**
   * Create a new appointment
   * @param {Object} appointmentData - Appointment data
   * @returns {Promise<Object>} - Created appointment
   */
  async createAppointment(appointmentData) {
    const response = await api.post('/appointments', appointmentData);
    return response.data;
  }

  /**
   * Get a specific appointment by ID
   * @param {number} id - Appointment ID
   * @returns {Promise<Object>} - Appointment data
   */
  async getAppointment(id) {
    const response = await api.get(`/appointments/${id}`);
    return response.data;
  }

  /**
   * Update an existing appointment
   * @param {number} id - Appointment ID
   * @param {Object} appointmentData - Updated data
   * @returns {Promise<Object>} - Updated appointment
   */
  async updateAppointment(id, appointmentData) {
    const response = await api.put(`/appointments/${id}`, appointmentData);
    return response.data;
  }

  /**
   * Delete an appointment
   * @param {number} id - Appointment ID
   * @returns {Promise<Object>} - Delete confirmation
   */
  async deleteAppointment(id) {
    const response = await api.delete(`/appointments/${id}`);
    return response.data;
  }

  /**
   * Update appointment status
   * @param {number} id - Appointment ID
   * @param {string} status - New status
   * @returns {Promise<Object>} - Updated appointment
   */
  async updateAppointmentStatus(id, status) {
    const response = await api.put(`/appointments/${id}/status`, { status });
    return response.data;
  }

  /**
   * Get doctor's schedule
   * @param {number} doctor_id - Doctor ID
   * @param {string} date - Date in YYYY-MM-DD format
   * @returns {Promise<Array>} - Array of appointments
   */
  async getDoctorSchedule(doctor_id, date) {
    const response = await api.get(`/appointments/doctor/${doctor_id}/schedule`, {
      params: { date }
    });
    return response.data;
  }

  /**
   * Get patient's upcoming appointments
   * @param {number} patient_id - Patient ID
   * @returns {Promise<Array>} - Array of appointments
   */
  async getPatientUpcomingAppointments(patient_id) {
    const response = await api.get(`/appointments/patient/${patient_id}/upcoming`);
    return response.data;
  }

  /**
   * Get queue for specific date
   * @param {string} date - Date in YYYY-MM-DD format
   * @returns {Promise<Array>} - Array of appointments
   */
  async getQueueForDate(date) {
    const response = await api.get(`/appointments/queue/${date}`);
    return response.data;
  }

  // Keep these if you need them, but consider moving to respective services
  async getDoctors() {
    const response = await api.get('/doctors');
    return response.data;
  }

  async getPatients() {
    const response = await api.get('/patients');
    return response.data;
  }

  async getAppointmentStatusOptions() {
    return ['SCHEDULED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];
  }
}

export const appointmentService = new AppointmentService();