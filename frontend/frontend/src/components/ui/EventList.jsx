import EventItem from './EventItem';
import './EventList.css';

const EventList = ({ events, onEdit, onDelete, onRegister, onUnregister, loading }) => {
  if (loading) {
    return (
      <div className="event-list-loading">
        <div className="loader"></div>
        <p>Chargement des événements...</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="event-list-empty">
        <p>Aucun événement trouvé</p>
      </div>
    );
  }

  return (
    <div className="event-list">
      <h3 className="event-list-title">📋 Liste des événements ({events.length})</h3>
      {events.map((event) => (
        <EventItem
          key={event._id}
          event={event}
          onEdit={onEdit}
          onDelete={onDelete}
          onRegister={onRegister}
          onUnregister={onUnregister}
        />
      ))}
    </div>
  );
};

export default EventList;