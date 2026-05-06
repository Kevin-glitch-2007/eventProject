const Event = require("../models/Event");

// ============================================
// 📌 GET /api/events - Récupérer tous les événements
// 📌 GET /api/events?category=conférence&status=à venir
// ============================================
exports.getAllEvents = async (req, res) => {
  try {
    const { category, status, location, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
    
    let filter = {};
    
    // Filtres
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    
    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const events = await Event.find(filter)
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Event.countDocuments(filter);
    
    res.json({
      success: true,
      count: events.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: events
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// ============================================
// 📌 GET /api/events/:id - Récupérer un événement spécifique
// ============================================
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        error: "Événement non trouvé" 
      });
    }
    
    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// ============================================
// 📌 POST /api/events - Créer un événement
// ============================================
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      category,
      maxParticipants,
      price,
      imageUrl
    } = req.body;
    
    // Validation
    if (!title || !date || !location) {
      return res.status(400).json({
        success: false,
        error: "Le titre, la date et le lieu sont requis"
      });
    }
    
    const newEvent = new Event({
      title: title.trim(),
      description: description ? description.trim() : "",
      date,
      location: location.trim(),
      category: category || "autre",
      maxParticipants: maxParticipants || 100,
      price: price || 0,
      imageUrl: imageUrl || "",
      status: new Date(date) > new Date() ? "à venir" : "terminé"
    });
    
    await newEvent.save();
    
    res.status(201).json({
      success: true,
      data: newEvent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ============================================
// 📌 PUT /api/events/:id - Mettre à jour un événement
// ============================================
exports.updateEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      category,
      maxParticipants,
      price,
      status,
      imageUrl
    } = req.body;
    
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Événement non trouvé"
      });
    }
    
    // Mise à jour des champs
    if (title) event.title = title.trim();
    if (description !== undefined) event.description = description.trim();
    if (date) event.date = date;
    if (location) event.location = location.trim();
    if (category) event.category = category;
    if (maxParticipants) event.maxParticipants = maxParticipants;
    if (price !== undefined) event.price = price;
    if (status) event.status = status;
    if (imageUrl) event.imageUrl = imageUrl;
    
    event.updatedAt = Date.now();
    
    await event.save();
    
    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ============================================
// 📌 DELETE /api/events/:id - Supprimer un événement
// ============================================
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Événement non trouvé"
      });
    }
    
    res.json({
      success: true,
      message: "Événement supprimé avec succès",
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ============================================
// 📌 POST /api/events/:id/register - Inscription à un événement
// ============================================
exports.registerToEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Événement non trouvé"
      });
    }
    
    if (event.status !== "à venir") {
      return res.status(400).json({
        success: false,
        error: "Impossible de s'inscrire à cet événement"
      });
    }
    
    const success = await event.addParticipant();
    
    if (!success) {
      return res.status(400).json({
        success: false,
        error: "L'événement est complet"
      });
    }
    
    res.json({
      success: true,
      message: "Inscription réussie",
      data: {
        placesRestantes: event.maxParticipants - event.currentParticipants,
        currentParticipants: event.currentParticipants
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ============================================
// 📌 POST /api/events/:id/unregister - Désinscription d'un événement
// ============================================
exports.unregisterFromEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Événement non trouvé"
      });
    }
    
    const success = await event.removeParticipant();
    
    if (!success) {
      return res.status(400).json({
        success: false,
        error: "Aucun participant à retirer"
      });
    }
    
    res.json({
      success: true,
      message: "Désinscription réussie",
      data: {
        placesRestantes: event.maxParticipants - event.currentParticipants,
        currentParticipants: event.currentParticipants
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ============================================
// 📌 GET /api/events/stats/summary - Statistiques globales
// ============================================
exports.getStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const upcomingEvents = await Event.countDocuments({ status: "à venir" });
    const completedEvents = await Event.countDocuments({ status: "terminé" });
    const cancelledEvents = await Event.countDocuments({ status: "annulé" });
    
    const totalParticipants = await Event.aggregate([
      { $group: { _id: null, total: { $sum: "$currentParticipants" } } }
    ]);
    
    const categoriesStats = await Event.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);
    
    res.json({
      success: true,
      data: {
        totalEvents,
        upcomingEvents,
        completedEvents,
        cancelledEvents,
        totalParticipants: totalParticipants[0]?.total || 0,
        categoriesStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};