const express = require("express");
const {
  listUsers,
  updateUser,
  listEvents,
  listOrganizations,
  updateOrganizationStatus
} = require("../controllers/adminController");
const { requireAuth, requireRole } = require("../middleware/auth");
const { updateEventStatus } = require("../controllers/eventController");

const router = express.Router();

router.use(requireAuth, requireRole("admin"));
router.get("/users", listUsers);
router.patch("/users/:userId", updateUser);
router.get("/organizations", listOrganizations);
router.patch("/organizations/:organizationId/status", updateOrganizationStatus);
router.get("/events", listEvents);
router.patch("/events/:eventId/status", updateEventStatus);

module.exports = router;
