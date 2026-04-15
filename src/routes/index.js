const express = require("express");

const authRoutes = require("./v1/auth.routes");
const bookingRoutes = require("./v1/booking.routes");
const docsRoutes = require("./v1/docs.routes");
const eventRoutes = require("./v1/event.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/events", eventRoutes);
router.use("/bookings", bookingRoutes);
router.use("/docs", docsRoutes);

module.exports = router;
