const Event = require("../models/Event");
const Organization = require("../models/Organization");
const HttpError = require("../utils/HttpError");
const parsePagination = require("../utils/pagination");
const { validateOrganization } = require("../utils/validation");
const { saveUploadedImage, removeUploadedImage } = require("../middleware/imageUpload");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const listPublicOrganizations = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { status: "active" };
  const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };

  const [organizations, total] = await Promise.all([
    Organization.find(filter)
      .select("name description website logoUrl createdAt")
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit),
    Organization.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: { organizations, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

const getPublicOrganization = async (req, res) => {
  const organization = await Organization.findOne({
    _id: req.params.organizationId,
    status: "active"
  })
    .select("name description contactEmail website logoUrl createdAt")
    .populate("owner", "name");
  if (!organization) throw new HttpError(404, "Organization not found.");

  const events = await Event.find({
    organization: organization.id,
    status: "published",
    startsAt: { $gte: new Date() }
  })
    .select("-meetingUrl")
    .populate("organizer", "name")
    .sort({ startsAt: 1 })
    .limit(12);

  res.json({ success: true, data: { organization, events } });
};

const listMyOrganizations = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { owner: req.user.id };
  const [organizations, total] = await Promise.all([
    Organization.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Organization.countDocuments(filter)
  ]);
  res.json({
    success: true,
    data: { organizations, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
};

const createOrganization = async (req, res) => {
  const body = req.body || {};
  const logo = req.files?.logo?.[0];
  if (!logo) throw new HttpError(400, "Organization logo is required.", { logo: "Upload an organization logo." });
  validateOrganization(body);
  const logoUrl = await saveUploadedImage(logo);
  let organization;
  try {
    organization = await Organization.create({
      name: body.name.trim(),
      description: body.description.trim(),
      contactEmail: body.contactEmail.trim().toLowerCase(),
      website: typeof body.website === "string" ? body.website.trim() : "",
      logoUrl,
      owner: req.user.id
    });
  } catch (error) {
    await removeUploadedImage(logoUrl);
    throw error;
  }
  res.status(201).json({ success: true, data: { organization } });
};

const updateOrganization = async (req, res) => {
  const body = req.body || {};
  const organization = await Organization.findById(req.params.organizationId);
  if (!organization) throw new HttpError(404, "Organization not found.");
  if (String(organization.owner) !== req.user.id) {
    throw new HttpError(403, "You can only edit organizations you own.");
  }

  const next = {
    name: body.name === undefined ? organization.name : body.name,
    description: body.description === undefined ? organization.description : body.description,
    contactEmail: body.contactEmail === undefined ? organization.contactEmail : body.contactEmail,
    website: body.website === undefined ? organization.website : body.website
  };
  const logo = req.files?.logo?.[0];
  if (!logo && !organization.logoUrl) {
    throw new HttpError(400, "Organization logo is required.", { logo: "Upload an organization logo." });
  }
  validateOrganization(next);
  const logoUrl = logo ? await saveUploadedImage(logo) : organization.logoUrl;
  organization.set({
    name: next.name.trim(),
    description: next.description.trim(),
    contactEmail: next.contactEmail.trim().toLowerCase(),
    website: next.website.trim(),
    logoUrl
  });
  try {
    await organization.save();
  } catch (error) {
    if (logo) await removeUploadedImage(logoUrl);
    throw error;
  }
  res.json({ success: true, data: { organization } });
};

module.exports = {
  listPublicOrganizations,
  getPublicOrganization,
  listMyOrganizations,
  createOrganization,
  updateOrganization
};
