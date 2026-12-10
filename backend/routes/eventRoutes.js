const express = require("express");
const {
  listPublicEvents,
  getPublicEvent,
  listMyEvents,
  createEvent,
  updateEvent,
  updateEventStatus,
  listEventRegistrations
} = require("../controllers/eventController");
const { requireAuth, requireRole } = require("../middleware/auth");
const { imageUpload } = require("../middleware/imageUpload");

const router = express.Router();

router.get("/", listPublicEvents);
router.get("/mine", requireAuth, requireRole("organizer", "admin"), listMyEvents);
router.post(
  "/",
  requireAuth,
  requireRole("organizer"),
  imageUpload([{ name: "eventLogo", maxCount: 1 }, { name: "bannerImage", maxCount: 1 }]),
  createEvent
);
router.get("/:eventId/registrations", requireAuth, requireRole("organizer", "admin"), listEventRegistrations);
router.patch("/:eventId/status", requireAuth, requireRole("organizer", "admin"), updateEventStatus);
router.patch(
  "/:eventId",
  requireAuth,
  requireRole("organizer", "admin"),
  imageUpload([{ name: "eventLogo", maxCount: 1 }, { name: "bannerImage", maxCount: 1 }]),
  updateEvent
);
router.get("/:eventId", getPublicEvent);

module.exports = router;
