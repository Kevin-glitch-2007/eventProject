import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour logger les requêtes
api.interceptors.request.use(request => {
  console.log('📤 Requête:', request.method.toUpperCase(), request.url);
  return request;
});

api.interceptors.response.use(
  response => {
    console.log('📥 Réponse:', response.status, response.config.url);
    console.log('Données:', response.data);
    return response;
  },
  error => {
    console.error('❌ Erreur API:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export const eventService = {
  // Récupérer tous les événements
  getAllEvents: async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters).toString();
      const url = `/events${params ? `?${params}` : ''}`;
      console.log('Appel GET:', url);
      const response = await api.get(url);
      console.log('Réponse GET complète:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erreur getAllEvents:', error);
      throw error.response?.data || error.message;
    }
  },

  getEventById: async (id) => {
    try {
      const response = await api.get(`/events/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  createEvent: async (eventData, imageFile = null) => {
    try {
      let dataToSend;
      let headers = {};

      if (imageFile) {
        dataToSend = new FormData();
        dataToSend.append('title', eventData.title);
        dataToSend.append('description', eventData.description || '');
        dataToSend.append('date', eventData.date);
        dataToSend.append('location', eventData.location);
        dataToSend.append('category', eventData.category);
        dataToSend.append('maxParticipants', eventData.maxParticipants);
        dataToSend.append('price', eventData.price);
        dataToSend.append('image', imageFile);
        console.log('Envoi avec FormData (image incluse)');
      } else {
        dataToSend = eventData;
        headers = { 'Content-Type': 'application/json' };
        console.log('Envoi JSON:', dataToSend);
      }

      const response = await api.post('/events', dataToSend, { headers });
      return response.data;
    } catch (error) {
      console.error('Erreur createEvent:', error);
      throw error.response?.data || error.message;
    }
  },

  updateEvent: async (id, eventData, imageFile = null) => {
    try {
      let dataToSend;
      let headers = {};

      if (imageFile) {
        dataToSend = new FormData();
        dataToSend.append('title', eventData.title);
        dataToSend.append('description', eventData.description || '');
        dataToSend.append('date', eventData.date);
        dataToSend.append('location', eventData.location);
        dataToSend.append('category', eventData.category);
        dataToSend.append('maxParticipants', eventData.maxParticipants);
        dataToSend.append('price', eventData.price);
        dataToSend.append('image', imageFile);
      } else {
        dataToSend = eventData;
        headers = { 'Content-Type': 'application/json' };
      }

      const response = await api.put(`/events/${id}`, dataToSend, { headers });
      return response.data;
    } catch (error) {
      console.error('Erreur updateEvent:', error);
      throw error.response?.data || error.message;
    }
  },

  deleteEvent: async (id) => {
    try {
      const response = await api.delete(`/events/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur deleteEvent:', error);
      throw error.response?.data || error.message;
    }
  },

  registerToEvent: async (id) => {
    try {
      const response = await api.post(`/events/${id}/register`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  unregisterFromEvent: async (id) => {
    try {
      const response = await api.post(`/events/${id}/unregister`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/events/stats/summary');
      return response.data;
    } catch (error) {
      console.error('Erreur getStats:', error);
      throw error.response?.data || error.message;
    }
  },
};

export default api;