// src/services/VoiceService.js
import api from './baseApi'; // Pre-configured axios instance

class VoiceService {
  async startVoiceChat() {
    const response = await api.post('/voice/start');
    return response.data;
  }

  async stopVoiceChat() {
    const response = await api.post('/voice/stop');
    return response.data;
  }
}

export default new VoiceService();
