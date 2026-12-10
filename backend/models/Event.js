const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 160
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 10000
    },
    eventLogoUrl: {
      type: String,
      trim: true,
      default: ""
    },
    bannerImageUrl: {
      type: String,
      trim: true,
      default: ""
    },
    format: {
      type: String,
      enum: ["in-person", "online"],
      required: true
    },
    venueName: {
      type: String,
      trim: true,
      maxlength: 200
    },
    address: {
      type: String,
      trim: true,
      maxlength: 500
    },
    meetingUrl: {
      type: String,
      trim: true,
      maxlength: 2048
    },
    startsAt: {
      type: Date,
      required: true
    },
    endsAt: {
      type: Date,
      required: true
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 100000
    },
    registrationCount: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ["draft", "published", "unpublished", "cancelled"],
      default: "published"
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      index: true
    }
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, startsAt: 1 });
eventSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Event", eventSchema);
