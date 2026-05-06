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
    setLoading(true);
    setError(null);
    try {
      const response = await eventService.getAllEvents(filters);
      setEvents(response.data || []);
      return response;
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des événements');
      toast.error('Erreur de chargement');
      return null;
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Créer un événement
  const createEvent = async (eventData) => {
    setLoading(true);
    try {
      const response = await eventService.createEvent(eventData);
      toast.success('Événement créé avec succès !');
      await loadEvents();
      return response;
    } catch (err) {
      toast.error(err.error || 'Erreur lors de la création');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour un événement
  const updateEvent = async (id, eventData) => {
    setLoading(true);
    try {
      const response = await eventService.updateEvent(id, eventData);
      toast.success('Événement modifié avec succès !');
      await loadEvents();
      return response;
    } catch (err) {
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
      await eventService.deleteEvent(id);
      toast.success('Événement supprimé avec succès !');
      await loadEvents();
      return true;
    } catch (err) {
      toast.error(err.error || 'Erreur lors de la suppression');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // S'inscrire à un événement
  const registerToEvent = async (id) => {
    try {
      const response = await eventService.registerToEvent(id);
      toast.success(response.message || 'Inscription réussie !');
      await loadEvents();
      return response;
    } catch (err) {
      toast.error(err.error || 'Erreur lors de l\'inscription');
      return null;
    }
  };

  // Se désinscrire
  const unregisterFromEvent = async (id) => {
    try {
      const response = await eventService.unregisterFromEvent(id);
      toast.success(response.message || 'Désinscription réussie !');
      await loadEvents();
      return response;
    } catch (err) {
      toast.error(err.error || 'Erreur lors de la désinscription');
      return null;
    }
  };

  // Appliquer les filtres
  const applyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  // Charger au montage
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