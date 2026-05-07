import { useState, useEffect } from 'react';
import './EventInput.css';

const EventInput = ({ onSubmit, initialData = null, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '', // Ajout de l'heure
    location: '',
    category: 'autre',
    customCategory: '', // Catégorie personnalisée
    maxParticipants: 100,
    price: 0,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (initialData) {
      // Formater la date et l'heure
      const eventDate = new Date(initialData.date);
      const dateStr = eventDate.toISOString().split('T')[0];
      const timeStr = eventDate.toTimeString().slice(0, 5);
      
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        date: dateStr,
        time: timeStr,
        location: initialData.location || '',
        category: initialData.category || 'autre',
        customCategory: initialData.category && !['conférence', 'atelier', 'meetup', 'webinaire', 'autre'].includes(initialData.category) ? initialData.category : '',
        maxParticipants: initialData.maxParticipants || 100,
        price: initialData.price || 0,
      });
      // Si l'événement a une image existante, l'afficher
      if (initialData.imageUrl) {
        setImagePreview(`http://localhost:5000${initialData.imageUrl}`);
      }
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validation du type de fichier
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('Veuillez sélectionner une image valide (JPEG, PNG, GIF, WEBP)');
        return;
      }
      
      // Validation de la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('L\'image ne doit pas dépasser 5MB');
        return;
      }

      setImageFile(file);
      
      // Créer un aperçu
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      
      // Simuler une barre de progression
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(() => setUploadProgress(0), 1000);
        }
      }, 100);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setUploadProgress(0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Déterminer la catégorie finale
    let finalCategory = formData.category;
    if (formData.category === 'autre' && formData.customCategory.trim()) {
      finalCategory = formData.customCategory.trim();
    }
    
    // Combiner date et heure
    const dateTime = new Date(`${formData.date}T${formData.time || '00:00'}`);
    
    const eventData = {
      title: formData.title,
      description: formData.description,
      date: dateTime.toISOString(),
      location: formData.location,
      category: finalCategory,
      maxParticipants: parseInt(formData.maxParticipants),
      price: parseFloat(formData.price),
    };
    
    if (formData.title && formData.date && formData.location) {
      onSubmit(eventData, imageFile);
      if (!initialData) {
        // Réinitialiser le formulaire
        setFormData({
          title: '',
          description: '',
          date: '',
          time: '',
          location: '',
          category: 'autre',
          customCategory: '',
          maxParticipants: 100,
          price: 0,
        });
        setImageFile(null);
        setImagePreview('');
      }
    }
  };

  return (
    <div className="event-input-container">
      <h3>{initialData ? '✏️ Modifier l\'événement' : '➕ Ajouter un événement'}</h3>
      <form onSubmit={handleSubmit}>
        {/* Titre */}
        <input
          type="text"
          name="title"
          placeholder="📌 Titre de l'événement *"
          value={formData.title}
          onChange={handleChange}
          required
        />
        
        {/* Date et Heure - comme au début */}
        <div className="form-row">
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
          
          <input
            type="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            required
          />
        </div>
        
        {/* Lieu */}
        <input
          type="text"
          name="location"
          placeholder="📍 Lieu *"
          value={formData.location}
          onChange={handleChange}
          required
        />
        
        {/* Description */}
        <textarea
          name="description"
          placeholder="📝 Description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
        />
        
        {/* Catégorie avec option autre personnalisable */}
        <div className="form-group">
          <select name="category" value={formData.category} onChange={handleChange}>
            <option value="conférence">🎤 Conférence</option>
            <option value="atelier">🔧 Atelier</option>
            <option value="meetup">🤝 Meetup</option>
            <option value="webinaire">💻 Webinaire</option>
            <option value="autre">📌 Autre</option>
          </select>
          
          {/* Champ personnalisé pour "Autre" */}
          {formData.category === 'autre' && (
            <input
              type="text"
              name="customCategory"
              placeholder="✏️ Entrez votre catégorie personnalisée"
              value={formData.customCategory}
              onChange={handleChange}
              className="custom-category-input"
            />
          )}
        </div>
        
        {/* Participants et Prix */}
        <div className="form-row">
          <input
            type="number"
            name="maxParticipants"
            placeholder="👥 Nombre maximum de participants"
            value={formData.maxParticipants}
            onChange={handleChange}
            min="1"
          />
          
          <input
            type="number"
            name="price"
            placeholder="💰 Prix (€)"
            value={formData.price}
            onChange={handleChange}
            min="0"
            step="1"
          />
        </div>

        {/* Section upload d'image */}
        <div className="image-upload-section">
          <label className="image-upload-label">
            <div className="upload-icon">🖼️</div>
            <span>Ajouter une image</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
          </label>
          <p className="upload-hint">JPEG, PNG, GIF, WEBP, JFIF (max. 5MB)</p>
          
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${uploadProgress}%` }}>
                {uploadProgress}%
              </div>
            </div>
          )}

          {getImageUrl() && (
            <div className="image-preview">
              <img src={getImageUrl()} alt="Aperçu" />
              <button type="button" className="remove-image" onClick={removeImage}>
                ✕ Supprimer
              </button>
            </div>
          )}
        </div>
        
        <div className="form-actions">
          <button type="submit" className="btn-submit">
            {initialData ? '✅ Modifier' : '➕ Ajouter'}
          </button>
          {initialData && (
            <button type="button" className="btn-cancel" onClick={onCancel}>
              ❌ Annuler
            </button>
          )}
        </div>
      </form>
    </div>
  );
  
  function getImageUrl() {
    if (imagePreview) return imagePreview;
    if (initialData?.imageUrl) return `http://localhost:5000${initialData.imageUrl}`;
    return null;
  }
};

export default EventInput;