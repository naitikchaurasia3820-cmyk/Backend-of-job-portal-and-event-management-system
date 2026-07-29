const mongoose = require("mongoose");
const Event = require("../models/Event");
const Registration = require("../models/Registration");

// @desc    Register the logged-in user for an event (validates capacity)
// @route   POST /api/registrations/:eventId
// @access  Private
const registerForEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event || event.isCancelled || event.approvalStatus !== "approved") {
      return res.status(404).json({
        success: false,
        message: "Event not found, cancelled, or not yet approved",
      });
    }

    // Check for an existing registration (including a previously cancelled one)
    let registration = await Registration.findOne({ event: eventId, user: req.user._id });

    if (registration && registration.status === "registered") {
      return res.status(400).json({
        success: false,
        message: "You are already registered for this event",
      });
    }

    // Capacity validation
    const currentCount = await Registration.countDocuments({
      event: eventId,
      status: "registered",
    });

    if (currentCount >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: "Registration failed: this event has reached full capacity",
      });
    }

    if (registration) {
      // Re-activate a previously cancelled registration
      registration.status = "registered";
      await registration.save();
    } else {
      registration = await Registration.create({ event: eventId, user: req.user._id });
    }

    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel the logged-in user's registration for an event
// @route   DELETE /api/registrations/:eventId
// @access  Private
const cancelRegistration = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    const registration = await Registration.findOne({
      event: eventId,
      user: req.user._id,
      status: "registered",
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "No active registration found for this event",
      });
    }

    registration.status = "cancelled";
    await registration.save();

    res.status(200).json({ success: true, message: "Registration cancelled successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the logged-in user's registrations
// @route   GET /api/registrations/my-registrations
// @access  Private
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      user: req.user._id,
      status: "registered",
    }).populate("event", "title date time location capacity");

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations for a specific event (organizer or admin only)
// @route   GET /api/registrations/event/:eventId
// @access  Private
const getEventRegistrations = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only the organizer or an admin can view this event's registrations",
      });
    }

    const registrations = await Registration.find({
      event: eventId,
      status: "registered",
    }).populate("user", "name email");

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventRegistrations,
};
