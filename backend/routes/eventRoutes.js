const express = require("express");
const router = express.Router();
const eventController = require("../controllers/eventController");

// Routes principales
router.get("/", eventController.getAllEvents);
router.get("/stats/summary", eventController.getStats);
router.get("/:id", eventController.getEventById);
router.post("/", eventController.createEvent);
router.put("/:id", eventController.updateEvent);
router.delete("/:id", eventController.deleteEvent);

// Routes d'inscription
router.post("/:id/register", eventController.registerToEvent);
router.post("/:id/unregister", eventController.unregisterFromEvent);

module.exports = router;