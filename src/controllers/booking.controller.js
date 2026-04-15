const bookingService = require("../services/booking.service");

const bookEvent = async (req, res) => {
  const booking = await bookingService.bookEvent(
    {
      eventId: req.params.eventId,
      seats: req.body.seats,
    },
    req.user
  );

  res.status(201).json({
    message: "Event booked successfully",
    data: booking,
  });
};

const getBookings = async (req, res) => {
  const result = await bookingService.getBookings(req.query, req.user);
  res.status(200).json(result);
};

const cancelBooking = async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.bookingId, req.user);
  res.status(200).json({
    message: "Booking cancelled successfully",
    data: booking,
  });
};

module.exports = {
  bookEvent,
  getBookings,
  cancelBooking,
};
