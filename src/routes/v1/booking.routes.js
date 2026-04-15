const express = require("express");

const bookingController = require("../../controllers/booking.controller");
const { ROLES } = require("../../constants/roles");
const { authenticate } = require("../../middlewares/auth.middleware");
const { authorize } = require("../../middlewares/role.middleware");
const { validate } = require("../../middlewares/validation.middleware");
const { asyncHandler } = require("../../utils/asyncHandler");
const { validateBookingPayload } = require("../../validators/booking.validator");

const router = express.Router();

router.get("/", authenticate, authorize(ROLES.USER), asyncHandler(bookingController.getBookings));
router.post(
  "/events/:eventId",
  authenticate,
  authorize(ROLES.USER),
  validate(validateBookingPayload),
  asyncHandler(bookingController.bookEvent)
);
router.patch(
  "/:bookingId/cancel",
  authenticate,
  authorize(ROLES.USER),
  asyncHandler(bookingController.cancelBooking)
);

module.exports = router;
