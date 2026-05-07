import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { useEvents } from './hooks/useEvents';
import { eventService } from './api/event.service';
import EventInput from './components/ui/EventInput';
import EventList from './components/ui/EventList';
import EventFooter from './components/ui/EventFooter';
import './App.css';

function App() {
  const [editingEvent, setEditingEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const { 
    events, 
    loading, 
    createEvent, 
    updateEvent, 
    deleteEvent, 
    registerToEvent, 
    unregisterFromEvent,
    refreshEvents 
  } = useEvents();

  // Charger les statistiques
  const loadStats = async () => {
    try {
      const response = await eventService.getStats();
      console.log('Stats chargées:', response);
      if (response?.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Erreur chargement stats:', error);
    }
  };

  useEffect(() => {
    loadStats();
  }, [events]);

  const handleCreateEvent = async (eventData, imageFile) => {
    await createEvent(eventData, imageFile);
    await loadStats();
  };

  const handleUpdateEvent = async (eventData, imageFile) => {
    await updateEvent(editingEvent._id, eventData, imageFile);
    setEditingEvent(null);
    await loadStats();
  };

  const handleDeleteEvent = async (id) => {
    await deleteEvent(id);
    await loadStats();
  };

  const handleRegister = async (id) => {
    await registerToEvent(id);
    await loadStats();
  };

  const handleUnregister = async (id) => {
    await unregisterFromEvent(id);
    await loadStats();
  };

  const handleRefresh = async () => {
    await refreshEvents();
    await loadStats();
  };

  return (
    <>
      <Toaster position="top-right" />
      
      <nav className="navbar">
        <div className="nav-logo">🎯 EventManager</div>
        <ul className="nav-links">
          <li><a href="#home">Accueil</a></li>
          <li><a href="#form">Ajouter</a></li>
          <li><a href="#list">Événements</a></li>
        </ul>
      </nav>

      <div className="container" id="home">
        <div className="hero-section">
          <h1>🎉 Gestion d'Événements</h1>
          <p>Créez, gérez et suivez vos événements facilement</p>
        </div>

        <div id="form">
          <EventInput 
            onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
            initialData={editingEvent}
            onCancel={() => setEditingEvent(null)}
          />
        </div>

        <div id="list">
          <EventList 
            events={events}
            onEdit={setEditingEvent}
            onDelete={handleDeleteEvent}
            onRegister={handleRegister}
            onUnregister={handleUnregister}
            loading={loading}
          />
        </div>

        <EventFooter stats={stats} onRefresh={handleRefresh} />
      </div>
    </>
  );
}

export default App;