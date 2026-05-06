import { useState, useEffect } from 'react';
import './EventInput.css';

const EventInput = ({ onSubmit, initialData = null, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    category: 'autre',
    maxParticipants: 100,
    price: 0,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        date: initialData.date ? initialData.date.split('T')[0] : '',
        location: initialData.location || '',
        category: initialData.category || 'autre',
        maxParticipants: initialData.maxParticipants || 100,
        price: initialData.price || 0,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.title && formData.date && formData.location) {
      onSubmit(formData);
      if (!initialData) {
        setFormData({
          title: '',
          description: '',
          date: '',
          location: '',
          category: 'autre',
          maxParticipants: 100,
          price: 0,
        });
      }
    }
  };

  return (
    <div className="event-input-container">
      <h3>{initialData ? 'Modifier l\'événement' : 'Ajouter un événement'}</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Titre de l'événement *"
          value={formData.title}
          onChange={handleChange}
          required
        />
        
        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
        />
        
        <div className="form-row">
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
          
          <input
            type="text"
            name="location"
            placeholder="Lieu *"
            value={formData.location}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="form-row">
          <select name="category" value={formData.category} onChange={handleChange}>
            <option value="conférence">Conférence</option>
            <option value="atelier">Atelier</option>
            <option value="meetup">Meetup</option>
            <option value="webinaire">Webinaire</option>
            <option value="autre">Autre</option>
          </select>
          
          <input
            type="number"
            name="maxParticipants"
            placeholder="Max participants"
            value={formData.maxParticipants}
            onChange={handleChange}
            min="1"
          />
          
          <input
            type="number"
            name="price"
            placeholder="Prix (€)"
            value={formData.price}
            onChange={handleChange}
            min="0"
            step="1"
          />
        </div>
        
        <div className="form-actions">
          <button type="submit" className="btn-submit">
            {initialData ? 'Modifier' : 'Ajouter'}
          </button>
          {initialData && (
            <button type="button" className="btn-cancel" onClick={onCancel}>
              Annuler
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default EventInput;