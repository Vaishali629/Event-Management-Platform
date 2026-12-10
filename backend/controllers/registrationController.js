const mongoose = require("mongoose");
const Event = require("../models/Event");
const Organization = require("../models/Organization");
const Registration = require("../models/Registration");
const HttpError = require("../utils/HttpError");
const { parsePagination } = require("./eventController");

const registerForEvent = async (req, res) => {
  const session = await mongoose.startSession();
  let registration;
  try {
    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        {
          _id: req.params.eventId,
          status: "published",
          startsAt: { $gt: new Date() },
          $expr: { $lt: ["$registrationCount", "$capacity"] }
        },
        { $inc: { registrationCount: 1 } },
        { returnDocument: "after", session }
      );
      if (!event) {
        const existingEvent = await Event.findById(req.params.eventId).session(session);
        if (!existingEvent) throw new HttpError(404, "Event not found.");
        if (existingEvent.status !== "published" || existingEvent.startsAt <= new Date()) {
          throw new HttpError(409, "Registration for this event is closed.");
        }
        throw new HttpError(409, "This event is full.");
      }
      if (event.organization) {
        const organization = await Organization.findOne({
          _id: event.organization,
          status: "active"
        }).session(session);
        if (!organization) throw new HttpError(409, "Registration for this organization is currently closed.");
      }

      const existing = await Registration.findOne({
        event: event.id,
        attendee: req.user.id
      }).session(session);
      if (existing && existing.status === "active") {
        throw new HttpError(409, "You are already registered for this event.");
      }
      if (existing) {
        existing.status = "active";
        existing.registeredAt = new Date();
        existing.cancelledAt = null;
        registration = await existing.save({ session });
      } else {
        [registration] = await Registration.create(
          [{ event: event.id, attendee: req.user.id }],
          { session }
        );
      }
    });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, "You are already registered for this event.");
    throw error;
  } finally {
    await session.endSession();
  }
  res.status(201).json({ success: true, data: { registration } });
};

const cancelRegistration = async (req, res) => {
  const session = await mongoose.startSession();
  let registration;
  try {
    await session.withTransaction(async () => {
      registration = await Registration.findOne({
        event: req.params.eventId,
        attendee: req.user.id,
        status: "active"
      }).session(session);
      if (!registration) throw new HttpError(404, "Active registration not found.");

      const event = await Event.findOneAndUpdate(
        { _id: registration.event, startsAt: { $gt: new Date() }, registrationCount: { $gt: 0 } },
        { $inc: { registrationCount: -1 } },
        { returnDocument: "after", session }
      );
      if (!event) throw new HttpError(409, "Registration can no longer be cancelled.");

      registration.status = "cancelled";
      registration.cancelledAt = new Date();
      await registration.save({ session });
    });
  } finally {
    await session.endSession();
  }
  res.json({ success: true, data: { registration } });
};

const getMyRegistration = async (req, res) => {
  const registration = await Registration.findOne({
    event: req.params.eventId,
    attendee: req.user.id
  }).populate("event");
  res.json({ success: true, data: { registration } });
};

const listMyRegistrations = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { attendee: req.user.id };
  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .populate({
        path: "event",
        populate: { path: "organizer", select: "name" }
      })
      .sort({ registeredAt: -1 })
      .skip(skip)
      .limit(limit),
    Registration.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: { registrations, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

module.exports = { registerForEvent, cancelRegistration, getMyRegistration, listMyRegistrations };
