import { useState, useEffect, useCallback } from 'react';
import { eventService } from '../api/event.service';
import toast from 'react-hot-toast';

export const useEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});

  // Charger tous les événements
  const loadEvents = useCallback(async () => {
    console.log('========== LOAD EVENTS START ==========');
    setLoading(true);
    setError(null);
    
    try {
      console.log('Appel API getAllEvents avec filtres:', filters);
      const response = await eventService.getAllEvents(filters);
      console.log('Réponse brute de l\'API:', response);
      
      let eventsData = [];
      
      // Vérifier la structure de la réponse
      if (response && response.success === true) {
        console.log('Cas 1: response.success = true');
        eventsData = response.data || [];
      } 
      else if (response && response.data && Array.isArray(response.data)) {
        console.log('Cas 2: response.data est un tableau');
        eventsData = response.data;
      }
      else if (response && Array.isArray(response)) {
        console.log('Cas 3: response est un tableau');
        eventsData = response;
      }
      else if (response && response.events && Array.isArray(response.events)) {
        console.log('Cas 4: response.events est un tableau');
        eventsData = response.events;
      }
      else {
        console.log('Cas par défaut: structure non reconnue');
        eventsData = [];
      }
      
      console.log('Données extraites:', eventsData);
      console.log('Nombre d\'événements:', eventsData.length);
      
      setEvents(eventsData);
      return { success: true, data: eventsData };
      
    } catch (err) {
      console.error('Erreur dans loadEvents:', err);
      setError(err.message || 'Erreur lors du chargement des événements');
      toast.error('Erreur de chargement des événements');
      setEvents([]);
      return { success: false, error: err };
      
    } finally {
      setLoading(false);
      console.log('========== LOAD EVENTS END ==========');
    }
  }, [filters]);

  // Créer un événement
  const createEvent = async (eventData, imageFile) => {
    console.log('Création événement:', eventData);
    setLoading(true);
    try {
      const response = await eventService.createEvent(eventData, imageFile);
      console.log('Réponse création:', response);
      
      if (response && response.success) {
        toast.success('Événement créé avec succès !');
        await loadEvents();
        return response;
      } else {
        toast.error('Erreur lors de la création');
        return null;
      }
    } catch (err) {
      console.error('Erreur création:', err);
      toast.error(err.error || 'Erreur lors de la création');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour un événement
  const updateEvent = async (id, eventData, imageFile) => {
    setLoading(true);
    try {
      const response = await eventService.updateEvent(id, eventData, imageFile);
      if (response && response.success) {
        toast.success('Événement modifié avec succès !');
        await loadEvents();
        return response;
      } else {
        toast.error('Erreur lors de la modification');
        return null;
      }
    } catch (err) {
      console.error('Erreur modification:', err);
      toast.error(err.error || 'Erreur lors de la modification');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un événement
  const deleteEvent = async (id) => {
    setLoading(true);
    try {
      const response = await eventService.deleteEvent(id);
      if (response && response.success) {
        toast.success('Événement supprimé avec succès !');
        await loadEvents();
        return true;
      } else {
        toast.error('Erreur lors de la suppression');
        return false;
      }
    } catch (err) {
      console.error('Erreur suppression:', err);
      toast.error(err.error || 'Erreur lors de la suppression');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // S'inscrire
  const registerToEvent = async (id) => {
    try {
      const response = await eventService.registerToEvent(id);
      if (response && response.success) {
        toast.success(response.message || 'Inscription réussie !');
        await loadEvents();
        return response;
      } else {
        toast.error('Erreur lors de l\'inscription');
        return null;
      }
    } catch (err) {
      console.error('Erreur inscription:', err);
      toast.error(err.error || 'Erreur lors de l\'inscription');
      return null;
    }
  };

  // Se désinscrire
  const unregisterFromEvent = async (id) => {
    try {
      const response = await eventService.unregisterFromEvent(id);
      if (response && response.success) {
        toast.success(response.message || 'Désinscription réussie !');
        await loadEvents();
        return response;
      } else {
        toast.error('Erreur lors de la désinscription');
        return null;
      }
    } catch (err) {
      console.error('Erreur désinscription:', err);
      toast.error(err.error || 'Erreur lors de la désinscription');
      return null;
    }
  };

  const applyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return {
    events,
    loading,
    error,
    filters,
    createEvent,
    updateEvent,
    deleteEvent,
    registerToEvent,
    unregisterFromEvent,
    applyFilters,
    refreshEvents: loadEvents,
  };
};