const express = require("express");
const {
  registerForEvent,
  cancelRegistration,
  getMyRegistration,
  listMyRegistrations
} = require("../controllers/registrationController");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth, requireRole("attendee"));
router.get("/mine", listMyRegistrations);
router.get("/:eventId", getMyRegistration);
router.post("/:eventId", registerForEvent);
router.delete("/:eventId", cancelRegistration);

module.exports = router;
