const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Le titre est requis"],
    trim: true,
    maxlength: [100, "Le titre ne peut pas dépasser 100 caractères"]
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, "La description ne peut pas dépasser 1000 caractères"]
  },
  date: {
    type: Date,
    required: [true, "La date est requise"]
  },
  location: {
    type: String,
    required: [true, "Le lieu est requis"],
    trim: true
  },
  category: {
    type: String,
    enum: ["conférence", "atelier", "meetup", "webinaire", "autre"],
    default: "autre"
  },
  maxParticipants: {
    type: Number,
    min: [1, "Le nombre minimum de participants est 1"],
    default: 100
  },
  currentParticipants: {
    type: Number,
    default: 0,
    min: 0
  },
  price: {
    type: Number,
    min: 0,
    default: 0
  },
  status: {
    type: String,
    enum: ["à venir", "en cours", "terminé", "annulé"],
    default: "à venir"
  },
  imageUrl: {
    type: String,
    default: ""
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Middleware pour mettre à jour le status automatiquement
eventSchema.pre('save', function(next) {
  const now = new Date();
  if (this.date < now && this.status !== "terminé") {
    this.status = "terminé";
  }
  next();
});

// Méthode pour vérifier si l'événement est complet
eventSchema.methods.isFull = function() {
  return this.currentParticipants >= this.maxParticipants;
};

// Méthode pour ajouter un participant
eventSchema.methods.addParticipant = async function() {
  if (!this.isFull()) {
    this.currentParticipants += 1;
    await this.save();
    return true;
  }
  return false;
};

// Méthode pour retirer un participant
eventSchema.methods.removeParticipant = async function() {
  if (this.currentParticipants > 0) {
    this.currentParticipants -= 1;
    await this.save();
    return true;
  }
  return false;
};

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;