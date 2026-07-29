const Event = require("../models/Event");
const Registration = require("../models/Registration");

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (logged-in users)
const createEvent = async (req, res, next) => {
  try {
    const { title, description, date, time, location, capacity } = req.body;

    if (!title || !description || !date || !time || !location || !capacity) {
      return res.status(400).json({
        success: false,
        message: "title, description, date, time, location, and capacity are all required",
      });
    }

    const event = await Event.create({
      title,
      description,
      date,
      time,
      location,
      capacity,
      organizer: req.user._id,
      // Admins' own events are auto-approved; regular users' events need approval
      approvalStatus: req.user.role === "admin" ? "approved" : "pending",
    });

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events (only approved & non-cancelled, publicly visible),
//          with optional filters by date and/or location
// @route   GET /api/events?date=&location=&page=&limit=
// @access  Public
const getAllEvents = async (req, res, next) => {
  try {
    const { date, location, page = 1, limit = 10 } = req.query;

    const filter = { approvalStatus: "approved", isCancelled: false };

    if (date) {
      // Match events on the given calendar day
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }

    if (location) {
      filter.location = new RegExp(location, "i");
    }

    const events = await Event.find(filter)
      .populate("organizer", "name email")
      .sort({ date: 1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Event.countDocuments(filter);

    // Attach available seat count for each event
    const eventsWithSeats = await Promise.all(
      events.map(async (event) => {
        const availableSeats = await event.getAvailableSeats();
        return { ...event.toObject(), availableSeats };
      })
    );

    res.status(200).json({
      success: true,
      count: eventsWithSeats.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: eventsWithSeats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer", "name email");
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    const availableSeats = await event.getAvailableSeats();
    res.status(200).json({ success: true, data: { ...event.toObject(), availableSeats } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an event (organizer or admin only)
// @route   PUT /api/events/:id
// @access  Private
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only the organizer or an admin can update this event",
      });
    }

    const allowedFields = ["title", "description", "date", "time", "location", "capacity"];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) event[field] = req.body[field];
    });

    // Editing a non-admin's event sends it back for re-approval
    if (req.user.role !== "admin") {
      event.approvalStatus = "pending";
    }

    await event.save();
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an event entirely (organizer or admin only)
// @route   DELETE /api/events/:id
// @access  Private
const cancelEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only the organizer or an admin can cancel this event",
      });
    }

    event.isCancelled = true;
    await event.save();

    res.status(200).json({ success: true, message: "Event cancelled successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get events created by the logged-in user
// @route   GET /api/events/my-events
// @access  Private
const getMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ date: 1 });
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

// ----------------- ADMIN APPROVAL -----------------

// @desc    Get all pending events awaiting admin approval
// @route   GET /api/events/admin/pending
// @access  Private/Admin
const getPendingEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ approvalStatus: "pending" })
      .populate("organizer", "name email")
      .sort({ createdAt: 1 });
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a pending event
// @route   PUT /api/events/admin/:id/approval
// @access  Private/Admin
const setEventApproval = async (req, res, next) => {
  try {
    const { approvalStatus } = req.body; // "approved" | "rejected"
    if (!["approved", "rejected"].includes(approvalStatus)) {
      return res.status(400).json({
        success: false,
        message: "approvalStatus must be 'approved' or 'rejected'",
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { approvalStatus },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  cancelEvent,
  getMyEvents,
  getPendingEvents,
  setEventApproval,
};
