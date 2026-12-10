const express = require("express");
const {
  listPublicOrganizations,
  getPublicOrganization,
  listMyOrganizations,
  createOrganization,
  updateOrganization
} = require("../controllers/organizationController");
const { requireAuth, requireRole } = require("../middleware/auth");
const { imageUpload } = require("../middleware/imageUpload");

const router = express.Router();

router.get("/", listPublicOrganizations);
router.get("/mine", requireAuth, requireRole("organizer"), listMyOrganizations);
router.post("/", requireAuth, requireRole("organizer"), imageUpload([{ name: "logo", maxCount: 1 }]), createOrganization);
router.patch("/:organizationId", requireAuth, requireRole("organizer"), imageUpload([{ name: "logo", maxCount: 1 }]), updateOrganization);
router.get("/:organizationId", getPublicOrganization);

module.exports = router;
