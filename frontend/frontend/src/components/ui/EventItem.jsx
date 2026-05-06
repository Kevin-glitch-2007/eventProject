import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './EventItem.css';

const EventItem = ({ event, onEdit, onDelete, onRegister, onUnregister }) => {
  const isFull = event.currentParticipants >= event.maxParticipants;
  const isUpcoming = event.status === 'à venir';
  const placesLeft = event.maxParticipants - event.currentParticipants;

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd MMMM yyyy', { locale: fr });
  };

  const getCategoryIcon = (category) => {
    const icons = {
      conférence: '🎤',
      atelier: '🔧',
      meetup: '🤝',
      webinaire: '💻',
      autre: '📌',
    };
    return icons[category] || '📌';
  };

  const getStatusColor = (status) => {
    const colors = {
      'à venir': '#10b981',
      'en cours': '#f59e0b',
      'terminé': '#6b7280',
      'annulé': '#ef4444',
    };
    return colors[status] || '#6b7280';
  };

  return (
    <div className="event-item">
      <div className="event-header">
        <div className="event-title-section">
          <span className="event-category">{getCategoryIcon(event.category)}</span>
          <h3 className="event-title">{event.title}</h3>
          <span className="event-status" style={{ backgroundColor: getStatusColor(event.status) }}>
            {event.status}
          </span>
        </div>
        <div className="event-actions">
          <button className="btn-edit" onClick={() => onEdit(event)}>✏️ Modifier</button>
          <button className="btn-delete" onClick={() => onDelete(event._id)}>🗑️ Supprimer</button>
        </div>
      </div>
      
      <p className="event-description">{event.description || 'Aucune description'}</p>
      
      <div className="event-details">
        <div className="detail">
          <span className="detail-icon">📅</span>
          <span>{formatDate(event.date)}</span>
        </div>
        <div className="detail">
          <span className="detail-icon">📍</span>
          <span>{event.location}</span>
        </div>
        <div className="detail">
          <span className="detail-icon">💰</span>
          <span>{event.price === 0 ? 'Gratuit' : `${event.price} €`}</span>
        </div>
        <div className="detail">
          <span className="detail-icon">👥</span>
          <span>{event.currentParticipants} / {event.maxParticipants} participants</span>
        </div>
      </div>
      
      <div className="event-footer">
        <div className="places-left">
          {isUpcoming && !isFull && (
            <span className="places-badge">✅ {placesLeft} places restantes</span>
          )}
          {isUpcoming && isFull && (
            <span className="places-badge full">❌ Complet</span>
          )}
        </div>
        
        {isUpcoming && (
          <div className="registration-buttons">
            <button 
              className="btn-register"
              onClick={() => onRegister(event._id)}
              disabled={isFull}
            >
              S'inscrire
            </button>
            <button 
              className="btn-unregister"
              onClick={() => onUnregister(event._id)}
            >
              Se désinscrire
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventItem;