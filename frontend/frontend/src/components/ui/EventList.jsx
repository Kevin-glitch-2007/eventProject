import React, { useEffect } from 'react';
import EventItem from './EventItem';
import './EventList.css';

const EventList = ({ events, onEdit, onDelete, onRegister, onUnregister, loading }) => {
  // Logs de débogage
  console.log('========== EVENTLIST DEBUG ==========');
  console.log('events reçu:', events);
  console.log('events est un tableau?', Array.isArray(events));
  console.log('Nombre d\'événements:', events?.length || 0);
  console.log('loading:', loading);
  console.log('=====================================');

  if (loading) {
    return (
      <div className="event-list-loading">
        <div className="loader"></div>
        <p>Chargement des événements...</p>
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="event-list-empty">
        <div className="empty-state">
          <div className="empty-emoji">📭</div>
          <h3>Aucun événement trouvé</h3>
          <p>Commencez par ajouter votre premier événement !</p>
          <button 
            className="btn-add-first"
            onClick={() => document.getElementById('form')?.scrollIntoView({ behavior: 'smooth' })}
          >
            + Ajouter un événement
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="event-list">
      <div className="event-list-header">
        <h3 className="event-list-title">📋 Liste des événements</h3>
        <span className="event-count-badge">{events.length} événement{events.length > 1 ? 's' : ''}</span>
      </div>
      <div className="events-container">
        {events.map((event, index) => {
          console.log(`Affichage événement ${index + 1}:`, event);
          return (
            <EventItem
              key={event._id || event.id || index}
              event={event}
              onEdit={onEdit}
              onDelete={onDelete}
              onRegister={onRegister}
              onUnregister={onUnregister}
            />
          );
        })}
      </div>
    </div>
  );
};

export default EventList;