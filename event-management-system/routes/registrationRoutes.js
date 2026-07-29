const express = require("express");
const router = express.Router();
const {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventRegistrations,
} = require("../controllers/registrationController");
const { protect } = require("../middleware/auth");

router.get("/my-registrations", protect, getMyRegistrations);
router.get("/event/:eventId", protect, getEventRegistrations);

router
  .route("/:eventId")
  .post(protect, registerForEvent)
  .delete(protect, cancelRegistration);

module.exports = router;
