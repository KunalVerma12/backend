const express = require("express");

const eventController = require("../../controllers/event.controller");
const { ROLES } = require("../../constants/roles");
const { authenticate } = require("../../middlewares/auth.middleware");
const { authorize } = require("../../middlewares/role.middleware");
const { validate } = require("../../middlewares/validation.middleware");
const { asyncHandler } = require("../../utils/asyncHandler");
const {
  validateEventPayload,
  validatePartialEventPayload,
} = require("../../validators/event.validator");

const router = express.Router();

router.get("/", asyncHandler(eventController.getEvents));
router.get("/:eventId", asyncHandler(eventController.getEventById));
router.post(
  "/",
  authenticate,
  authorize(ROLES.USER),
  validate(validateEventPayload),
  asyncHandler(eventController.createEvent)
);
router.patch(
  "/:eventId",
  authenticate,
  authorize(ROLES.USER),
  validate(validatePartialEventPayload),
  asyncHandler(eventController.updateEvent)
);
router.delete(
  "/:eventId",
  authenticate,
  authorize(ROLES.USER),
  asyncHandler(eventController.deleteEvent)
);

module.exports = router;
