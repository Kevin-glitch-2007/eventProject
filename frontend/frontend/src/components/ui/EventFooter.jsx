import './EventFooter.css';

const EventFooter = ({ stats, onRefresh }) => {
  if (!stats) return null;

  return (
    <div className="event-footer-stats">
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{stats.totalEvents || 0}</span>
          <span className="stat-label">Total événements</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.upcomingEvents || 0}</span>
          <span className="stat-label">À venir</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.completedEvents || 0}</span>
          <span className="stat-label">Terminés</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.totalParticipants || 0}</span>
          <span className="stat-label">Participants</span>
        </div>
      </div>
      <button className="btn-refresh" onClick={onRefresh}>
        🔄 Actualiser
      </button>
    </div>
  );
};

export default EventFooter;