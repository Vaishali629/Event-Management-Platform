const Event = require("../models/Event");
const User = require("../models/User");
const Organization = require("../models/Organization");
const HttpError = require("../utils/HttpError");
const parsePagination = require("../utils/pagination");

const listUsers = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments()
  ]);
  res.json({
    success: true,
    data: { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

const updateUser = async (req, res) => {
  const body = req.body || {};
  const user = await User.findById(req.params.userId);
  if (!user) throw new HttpError(404, "User not found.");
  if (user.role === "admin") {
    throw new HttpError(403, "Administrator accounts cannot be changed here.");
  }

  const changes = {};
  if (body.role !== undefined) {
    if (!["attendee", "organizer"].includes(body.role)) {
      throw new HttpError(400, "Role must be attendee or organizer.");
    }
    changes.role = body.role;
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      throw new HttpError(400, "isActive must be true or false.");
    }
    changes.isActive = body.isActive;
  }
  if (!Object.keys(changes).length) throw new HttpError(400, "No valid user changes were provided.");
  Object.assign(user, changes);
  await user.save();
  res.json({ success: true, data: { user } });
};

const listEvents = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (typeof req.query.status === "string" && req.query.status) {
    const statuses = ["draft", "published", "unpublished", "cancelled"];
    if (!statuses.includes(req.query.status)) throw new HttpError(400, "The event status filter is invalid.");
    filter.status = req.query.status;
  }
  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate("organizer", "name email")
      .populate("organization", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Event.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: { events, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

const listOrganizations = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (typeof req.query.status === "string" && req.query.status) {
    if (!["active", "suspended"].includes(req.query.status)) {
      throw new HttpError(400, "The organization status filter is invalid.");
    }
    filter.status = req.query.status;
  }
  const [organizations, total] = await Promise.all([
    Organization.find(filter)
      .populate("owner", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Organization.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: { organizations, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

const updateOrganizationStatus = async (req, res) => {
  const body = req.body || {};
  if (!["active", "suspended"].includes(body.status)) {
    throw new HttpError(400, "Organization status must be active or suspended.");
  }
  const organization = await Organization.findByIdAndUpdate(
    req.params.organizationId,
    { status: body.status },
    { new: true, runValidators: true }
  ).populate("owner", "name email");
  if (!organization) throw new HttpError(404, "Organization not found.");
  res.json({ success: true, data: { organization } });
};

module.exports = { listUsers, updateUser, listEvents, listOrganizations, updateOrganizationStatus };
