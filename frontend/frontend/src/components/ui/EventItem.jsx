import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './EventItem.css';

const EventItem = ({ event, onEdit, onDelete, onRegister, onUnregister }) => {
  const isFull = event.currentParticipants >= event.maxParticipants;
  const isUpcoming = event.status === 'à venir';
  const placesLeft = event.maxParticipants - event.currentParticipants;

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd MMMM yyyy à HH:mm', { locale: fr });
  };

  // Fonction pour obtenir l'icône de catégorie
  const getCategoryIcon = (category) => {
    const icons = {
      conférence: '🎤',
      atelier: '🔧',
      meetup: '🤝',
      webinaire: '💻',
    };
    return icons[category] || '📌';
  };

  // Fonction pour obtenir le libellé de catégorie
  const getCategoryLabel = (category) => {
    const labels = {
      conférence: 'Conférence',
      atelier: 'Atelier',
      meetup: 'Meetup',
      webinaire: 'Webinaire',
    };
    return labels[category] || category;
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

  const getStatusText = (status) => {
    const texts = {
      'à venir': 'À venir',
      'en cours': 'En cours',
      'terminé': 'Terminé',
      'annulé': 'Annulé',
    };
    return texts[status] || status;
  };

  const getImageUrl = () => {
    if (event.imageUrl) {
      return `http://localhost:5000${event.imageUrl}`;
    }
    return null;
  };

  return (
    <div className="event-item">
      <div className="event-header">
        <div className="event-title-section">
          <span className="event-category-icon">{getCategoryIcon(event.category)}</span>
          <h3 className="event-title">{event.title}</h3>
          <span className="event-status" style={{ backgroundColor: getStatusColor(event.status) }}>
            {getStatusText(event.status)}
          </span>
        </div>
        <div className="event-actions">
          <button className="btn-edit" onClick={() => onEdit(event)} title="Modifier">
            ✏️ Modifier
          </button>
          <button className="btn-delete" onClick={() => onDelete(event._id)} title="Supprimer">
            🗑️ Supprimer
          </button>
        </div>
      </div>
      
      {/* Badge de catégorie */}
      <div className="event-category-badge">
        <span className="category-badge">
          {getCategoryIcon(event.category)} {getCategoryLabel(event.category)}
        </span>
      </div>
      
      {/* Affichage de l'image */}
      {getImageUrl() && (
        <div className="event-image">
          <img src={getImageUrl()} alt={event.title} loading="lazy" />
        </div>
      )}
      
      <p className="event-description">
        {event.description || '📝 Aucune description fournie pour cet événement.'}
      </p>
      
      <div className="event-details">
        <div className="detail">
          <span className="detail-icon">📅</span>
          <span className="detail-text">{formatDate(event.date)}</span>
        </div>
        <div className="detail">
          <span className="detail-icon">📍</span>
          <span className="detail-text">{event.location}</span>
        </div>
        <div className="detail">
          <span className="detail-icon">💰</span>
          <span className="detail-text">
            {event.price === 0 ? 'Gratuit' : `${event.price} €`}
          </span>
        </div>
        <div className="detail">
          <span className="detail-icon">👥</span>
          <span className="detail-text">
            {event.currentParticipants} / {event.maxParticipants} participants
          </span>
        </div>
      </div>
      
      {/* Barre de progression des participants */}
      <div className="participants-progress">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${(event.currentParticipants / event.maxParticipants) * 100}%` }}
        ></div>
        <span className="progress-percentage">
          {Math.round((event.currentParticipants / event.maxParticipants) * 100)}% rempli
        </span>
      </div>
      
      <div className="event-footer">
        <div className="places-left">
          {isUpcoming && !isFull && (
            <span className="places-badge">
              ✅ {placesLeft} place{placesLeft > 1 ? 's' : ''} restante{placesLeft > 1 ? 's' : ''}
            </span>
          )}
          {isUpcoming && isFull && (
            <span className="places-badge full">
              ❌ Complet - Plus de places disponibles
            </span>
          )}
          {!isUpcoming && event.status === 'terminé' && (
            <span className="places-badge ended">
              📅 Événement terminé
            </span>
          )}
          {!isUpcoming && event.status === 'annulé' && (
            <span className="places-badge cancelled">
              ⚠️ Événement annulé
            </span>
          )}
        </div>
        
        {isUpcoming && (
          <div className="registration-buttons">
            <button 
              className="btn-register"
              onClick={() => onRegister(event._id)}
              disabled={isFull}
            >
              📝 S'inscrire
            </button>
            <button 
              className="btn-unregister"
              onClick={() => onUnregister(event._id)}
            >
              ❌ Se désinscrire
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventItem;