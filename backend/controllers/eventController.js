const Event = require("../models/Event");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ============================================
// 📁 CONFIGURATION MULTER POUR L'UPLOAD D'IMAGES
// ============================================

// S'assurer que le dossier uploads existe
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuration du stockage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Générer un nom unique avec timestamp
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "event-" + uniqueSuffix + ext);
  },
});

// Filtrer les types de fichiers
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error("Seules les images sont autorisées (JPEG, PNG, GIF, WEBP)"));
  }
};

// Configuration multer
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: fileFilter,
});

// Middleware pour l'upload d'une seule image
exports.uploadImage = upload.single("image");

// ============================================
// 📌 GET /api/events - Récupérer tous les événements
// 📌 GET /api/events?category=conférence&status=à venir&page=1&limit=10
// ============================================
exports.getAllEvents = async (req, res) => {
  try {
    const {
      category,
      status,
      location,
      minPrice,
      maxPrice,
      page = 1,
      limit = 10,
    } = req.query;

    let filter = {};

    // Filtres
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (location) filter.location = { $regex: location, $options: "i" };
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
      data: events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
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
        error: "Événement non trouvé",
      });
    }

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// ============================================
// 📌 POST /api/events - Créer un événement (avec image)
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
    } = req.body;

    // Validation
    if (!title || !date || !location) {
      // Supprimer l'image uploadée si validation échoue
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        error: "Le titre, la date et le lieu sont requis",
      });
    }

    // Récupérer l'URL de l'image si uploadée
    let imageUrl = null;
    if (req.file) {
      imageUrl = "/uploads/" + req.file.filename;
    }

    const newEvent = new Event({
      title: title.trim(),
      description: description ? description.trim() : "",
      date,
      location: location.trim(),
      category: category || "autre",
      maxParticipants: maxParticipants ? Number(maxParticipants) : 100,
      price: price ? Number(price) : 0,
      imageUrl: imageUrl,
      status: new Date(date) > new Date() ? "à venir" : "terminé",
    });

    await newEvent.save();

    res.status(201).json({
      success: true,
      data: newEvent,
    });
  } catch (error) {
    // Supprimer l'image uploadée en cas d'erreur
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error("Erreur lors de la suppression de l'image:", err);
      }
    }
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// ============================================
// 📌 PUT /api/events/:id - Mettre à jour un événement (avec image)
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
    } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      // Supprimer l'image uploadée si événement non trouvé
      if (req.file) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (err) {
          console.error("Erreur lors de la suppression de l'image:", err);
        }
      }
      return res.status(404).json({
        success: false,
        error: "Événement non trouvé",
      });
    }

    // Si une nouvelle image est uploadée, supprimer l'ancienne
    if (req.file) {
      // Supprimer l'ancienne image si elle existe
      if (event.imageUrl) {
        const oldImagePath = path.join(__dirname, "..", event.imageUrl);
        try {
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
            console.log("Ancienne image supprimée:", oldImagePath);
          }
        } catch (err) {
          console.error("Erreur lors de la suppression de l'ancienne image:", err);
        }
      }
      // Mettre à jour avec la nouvelle image
      event.imageUrl = "/uploads/" + req.file.filename;
    }

    // Mise à jour des champs
    if (title) event.title = title.trim();
    if (description !== undefined) event.description = description.trim();
    if (date) event.date = date;
    if (location) event.location = location.trim();
    if (category) event.category = category;
    if (maxParticipants) event.maxParticipants = Number(maxParticipants);
    if (price !== undefined) event.price = Number(price);
    if (status) event.status = status;

    event.updatedAt = Date.now();

    // Mettre à jour le statut automatiquement si la date est passée
    if (new Date(event.date) < new Date() && event.status !== "terminé") {
      event.status = "terminé";
    }

    await event.save();

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    // Supprimer l'image uploadée en cas d'erreur
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error("Erreur lors de la suppression de l'image:", err);
      }
    }
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// ============================================
// 📌 DELETE /api/events/:id - Supprimer un événement (avec son image)
// ============================================
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Événement non trouvé",
      });
    }

    // Supprimer l'image associée si elle existe
    if (event.imageUrl) {
      const imagePath = path.join(__dirname, "..", event.imageUrl);
      try {
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
          console.log("Image supprimée:", imagePath);
        }
      } catch (err) {
        console.error("Erreur lors de la suppression de l'image:", err);
      }
    }

    // Supprimer l'événement
    await Event.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Événement supprimé avec succès",
      data: event,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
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
        error: "Événement non trouvé",
      });
    }

    if (event.status !== "à venir") {
      return res.status(400).json({
        success: false,
        error: "Impossible de s'inscrire à cet événement",
      });
    }

    const success = await event.addParticipant();

    if (!success) {
      return res.status(400).json({
        success: false,
        error: "L'événement est complet",
      });
    }

    res.json({
      success: true,
      message: "Inscription réussie",
      data: {
        placesRestantes: event.maxParticipants - event.currentParticipants,
        currentParticipants: event.currentParticipants,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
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
        error: "Événement non trouvé",
      });
    }

    const success = await event.removeParticipant();

    if (!success) {
      return res.status(400).json({
        success: false,
        error: "Aucun participant à retirer",
      });
    }

    res.json({
      success: true,
      message: "Désinscription réussie",
      data: {
        placesRestantes: event.maxParticipants - event.currentParticipants,
        currentParticipants: event.currentParticipants,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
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
      { $group: { _id: null, total: { $sum: "$currentParticipants" } } },
    ]);

    const categoriesStats = await Event.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const priceStats = await Event.aggregate([
      {
        $group: {
          _id: null,
          avgPrice: { $avg: "$price" },
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        totalEvents,
        upcomingEvents,
        completedEvents,
        cancelledEvents,
        totalParticipants: totalParticipants[0]?.total || 0,
        categoriesStats,
        priceStats: priceStats[0] || { avgPrice: 0, minPrice: 0, maxPrice: 0 },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// ============================================
// 🗑️ DELETE /api/events/image/:id - Supprimer uniquement l'image d'un événement
// ============================================
exports.deleteEventImage = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Événement non trouvé",
      });
    }

    if (!event.imageUrl) {
      return res.status(400).json({
        success: false,
        error: "Cet événement n'a pas d'image",
      });
    }

    // Supprimer le fichier image
    const imagePath = path.join(__dirname, "..", event.imageUrl);
    try {
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log("Image supprimée:", imagePath);
      }
    } catch (err) {
      console.error("Erreur lors de la suppression de l'image:", err);
    }

    // Supprimer la référence dans la base de données
    event.imageUrl = null;
    await event.save();

    res.json({
      success: true,
      message: "Image supprimée avec succès",
      data: event,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// ============================================
// 📌 GET /api/events/categories/all - Récupérer toutes les catégories
// ============================================
exports.getCategories = async (req, res) => {
  try {
    const categories = await Event.distinct("category");
    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// ============================================
// 📌 GET /api/events/search?q=mot - Recherche d'événements
// ============================================
exports.searchEvents = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: "Le terme de recherche est requis",
      });
    }

    const events = await Event.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } },
      ],
    }).sort({ date: 1 });

    res.json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};