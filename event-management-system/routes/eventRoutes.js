const express = require("express");
const router = express.Router();
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  cancelEvent,
  getMyEvents,
  getPendingEvents,
  setEventApproval,
} = require("../controllers/eventController");
const { protect, adminOnly } = require("../middleware/auth");

// IMPORTANT: specific routes must be declared before "/:id" routes

// Admin approval routes
router.get("/admin/pending", protect, adminOnly, getPendingEvents);
router.put("/admin/:id/approval", protect, adminOnly, setEventApproval);

// Logged-in user's own events
router.get("/my-events", protect, getMyEvents);

// Public listing + create
router.route("/").post(protect, createEvent).get(getAllEvents);

// Single event operations
router
  .route("/:id")
  .get(getEventById)
  .put(protect, updateEvent)
  .delete(protect, cancelEvent);

module.exports = router;
