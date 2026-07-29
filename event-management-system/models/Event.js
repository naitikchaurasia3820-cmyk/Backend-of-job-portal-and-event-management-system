const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    time: {
      type: String,
      required: [true, "Event time is required"], // e.g. "18:30"
    },
    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, "Event capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Admin approval workflow: newly created events start as "pending"
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    isCancelled: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

eventSchema.index({ date: 1, location: 1 });

// Virtual to check remaining seats — populated on demand by controller
eventSchema.methods.getAvailableSeats = async function () {
  const Registration = mongoose.model("Registration");
  const registeredCount = await Registration.countDocuments({
    event: this._id,
    status: "registered",
  });
  return this.capacity - registeredCount;
};

module.exports = mongoose.model("Event", eventSchema);
