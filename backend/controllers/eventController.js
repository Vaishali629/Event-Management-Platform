const Event = require("../models/Event");
const Registration = require("../models/Registration");
const Organization = require("../models/Organization");
const HttpError = require("../utils/HttpError");
const { validateEvent } = require("../utils/validation");
const parsePagination = require("../utils/pagination");
const { saveUploadedImage, removeUploadedImage } = require("../middleware/imageUpload");

const editableFields = [
  "title",
  "description",
  "format",
  "venueName",
  "address",
  "meetingUrl",
  "startsAt",
  "endsAt",
  "capacity"
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const listPublicEvents = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { status: "published", startsAt: { $gte: new Date() } };
  const activeOrganizationIds = await Organization.distinct("_id", { status: "active" });
  filter.$and = [{
    $or: [
      { organization: { $exists: false } },
      { organization: null },
      { organization: { $in: activeOrganizationIds } }
    ]
  }];
  const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const location = typeof req.query.location === "string" ? req.query.location.trim() : "";

  if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };
  if (location) {
    const matcher = { $regex: escapeRegex(location), $options: "i" };
    filter.$or = [
      { venueName: matcher },
      { address: matcher },
      ...(location.toLowerCase() === "online" ? [{ format: "online" }] : [])
    ];
  }
  if (req.query.from || req.query.to) {
    const range = {};
    if (req.query.from) {
      const from = new Date(req.query.from);
      if (Number.isNaN(from.getTime())) throw new HttpError(400, "The from date is invalid.");
      range.$gte = new Date(Math.max(from.getTime(), Date.now()));
    }
    if (req.query.to) {
      const to = new Date(req.query.to);
      if (Number.isNaN(to.getTime())) throw new HttpError(400, "The to date is invalid.");
      if (/^\d{4}-\d{2}-\d{2}$/.test(req.query.to)) to.setUTCHours(23, 59, 59, 999);
      range.$lte = to;
    }
    filter.startsAt = { ...filter.startsAt, ...range };
  }

  const [events, total] = await Promise.all([
    Event.find(filter)
      .select("-meetingUrl")
      .sort({ startsAt: 1 })
      .skip(skip)
      .limit(limit)
      .populate("organizer", "name")
      .populate("organization", "name logoUrl"),
    Event.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: { events, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

const getPublicEvent = async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    status: "published"
  }).select("-meetingUrl").populate("organizer", "name").populate("organization", "name logoUrl status");
  if (!event) throw new HttpError(404, "Event not found.");
  if (event.organization && event.organization.status === "suspended") {
    throw new HttpError(404, "Event not found.");
  }
  res.json({ success: true, data: { event } });
};

const listMyEvents = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = req.user.role === "admin" ? {} : { organizer: req.user.id };
  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate("organization", "name")
      .sort({ startsAt: 1 })
      .skip(skip)
      .limit(limit),
    Event.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: { events, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

const createEvent = async (req, res) => {
  const body = req.body || {};
  const eventLogo = req.files?.eventLogo?.[0];
  const bannerImage = req.files?.bannerImage?.[0];
  const mediaErrors = {};
  if (!eventLogo) mediaErrors.eventLogo = "Upload an event logo.";
  if (!bannerImage) mediaErrors.bannerImage = "Upload an event banner.";
  if (Object.keys(mediaErrors).length) {
    throw new HttpError(400, "Event logo and banner are required.", mediaErrors);
  }
  validateEvent(body);
  if (!body.organizationId) {
    throw new HttpError(400, "Choose an organization for this event.", {
      organizationId: "An organization is required."
    });
  }
  const organization = await Organization.findOne({
    _id: body.organizationId,
    owner: req.user.id,
    status: "active"
  });
  if (!organization) {
    throw new HttpError(400, "Choose an active organization that you own.", {
      organizationId: "The selected organization is unavailable."
    });
  }
  const eventLogoUrl = await saveUploadedImage(eventLogo);
  let bannerImageUrl;
  try {
    bannerImageUrl = await saveUploadedImage(bannerImage);
    const event = await Event.create({
      ...pickEditableFields(body),
      eventLogoUrl,
      bannerImageUrl,
      status: body.status === "draft" ? "draft" : "published",
      organizer: req.user.id,
      organization: organization.id
    });
    res.status(201).json({ success: true, data: { event } });
  } catch (error) {
    await Promise.all([removeUploadedImage(eventLogoUrl), removeUploadedImage(bannerImageUrl)]);
    throw error;
  }
};

const pickEditableFields = (source) =>
  Object.fromEntries(editableFields.filter((field) => source[field] !== undefined).map((field) => [field, source[field]]));

const updateEvent = async (req, res) => {
  const body = req.body || {};
  const event = await Event.findById(req.params.eventId);
  if (!event) throw new HttpError(404, "Event not found.");
  if (req.user.role !== "admin" && String(event.organizer) !== req.user.id) {
    throw new HttpError(403, "You can only edit your own events.");
  }

  const changes = pickEditableFields(body);
  const eventLogo = req.files?.eventLogo?.[0];
  const bannerImage = req.files?.bannerImage?.[0];
  if (body.organizationId !== undefined) {
    const organizationFilter = { _id: body.organizationId, status: "active" };
    if (req.user.role !== "admin") organizationFilter.owner = req.user.id;
    const organization = await Organization.findOne(organizationFilter);
    if (!organization) throw new HttpError(400, "Choose an active organization you are allowed to use.");
    changes.organization = organization.id;
  }
  if (!Object.keys(changes).length && !eventLogo && !bannerImage) {
    throw new HttpError(400, "No editable event details were provided.");
  }
  const next = { ...event.toObject(), ...changes };
  validateEvent(next);
  if (!event.eventLogoUrl && !eventLogo) {
    throw new HttpError(400, "Event logo is required.", { eventLogo: "Upload an event logo." });
  }
  if (!event.bannerImageUrl && !bannerImage) {
    throw new HttpError(400, "Event banner is required.", { bannerImage: "Upload an event banner." });
  }
  if (Number(next.capacity) < event.registrationCount) {
    throw new HttpError(409, "Capacity cannot be lower than the number of active registrations.");
  }

  const eventLogoUrl = eventLogo ? await saveUploadedImage(eventLogo) : event.eventLogoUrl;
  let bannerImageUrl;
  try {
    bannerImageUrl = bannerImage ? await saveUploadedImage(bannerImage) : event.bannerImageUrl;
    Object.assign(event, changes, { eventLogoUrl, bannerImageUrl });
    await event.save();
  } catch (error) {
    await Promise.all([
      eventLogo ? removeUploadedImage(eventLogoUrl) : Promise.resolve(),
      bannerImage ? removeUploadedImage(bannerImageUrl) : Promise.resolve()
    ]);
    throw error;
  }
  res.json({ success: true, data: { event } });
};

const updateEventStatus = async (req, res) => {
  const body = req.body || {};
  const allowedStatuses = ["draft", "published", "unpublished", "cancelled"];
  if (!allowedStatuses.includes(body.status)) {
    throw new HttpError(400, "Choose draft, published, unpublished, or cancelled.");
  }
  const event = await Event.findById(req.params.eventId);
  if (!event) throw new HttpError(404, "Event not found.");
  if (req.user.role !== "admin" && String(event.organizer) !== req.user.id) {
    throw new HttpError(403, "You can only manage your own events.");
  }
  if (body.status === "published" && event.startsAt <= new Date()) {
    throw new HttpError(400, "A past event cannot be published.");
  }
  if (body.status === "published" && event.organization) {
    const organization = await Organization.findOne({ _id: event.organization, status: "active" });
    if (!organization) {
      throw new HttpError(409, "Events cannot be published under a suspended organization.");
    }
  }
  event.status = body.status;
  await event.save();
  res.json({ success: true, data: { event } });
};

const listEventRegistrations = async (req, res) => {
  const event = await Event.findById(req.params.eventId).populate("organization", "name");
  if (!event) throw new HttpError(404, "Event not found.");
  if (req.user.role !== "admin" && String(event.organizer) !== req.user.id) {
    throw new HttpError(403, "You can only view registrations for your own events.");
  }
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { event: event.id, status: "active" };
  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .populate("attendee", "name email")
      .sort({ registeredAt: -1 })
      .skip(skip)
      .limit(limit),
    Registration.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: {
      event: { id: event.id, title: event.title, registrationCount: event.registrationCount, capacity: event.capacity },
      registrations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    }
  });
};

module.exports = {
  listPublicEvents,
  getPublicEvent,
  listMyEvents,
  createEvent,
  updateEvent,
  updateEventStatus,
  listEventRegistrations,
  parsePagination
};
