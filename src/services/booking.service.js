const Booking = require("../models/booking.model");
const Event = require("../models/event.model");
const { ROLES } = require("../constants/roles");
const { ApiError } = require("../utils/apiError");
const { getPagination } = require("../utils/pagination");

const bookEvent = async ({ eventId, seats }, actor) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  const existingBooking = await Booking.findOne({ user: actor.id, event: eventId });
  if (existingBooking) {
    throw new ApiError(409, "You have already booked this event");
  }

  const bookedSeatCount = await Booking.aggregate([
    { $match: { event: event._id, status: "confirmed" } },
    { $group: { _id: "$event", totalSeats: { $sum: "$seats" } } },
  ]);

  const seatsTaken = bookedSeatCount[0]?.totalSeats || 0;
  const remainingSeats = event.capacity - seatsTaken;

  if (seats > remainingSeats) {
    throw new ApiError(400, `Only ${remainingSeats} seat(s) remaining for this event`);
  }

  return Booking.create({
    user: actor.id,
    event: eventId,
    seats,
  });
};

const getBookings = async (query, actor) => {
  const { page, limit, skip } = getPagination(query);
  const filter = actor.role === ROLES.ADMIN ? {} : { user: actor.id };

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate("user", "name email role")
      .populate("event", "title date location capacity")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const cancelBooking = async (bookingId, actor) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  const isOwner = booking.user.toString() === actor.id;
  const isAdmin = actor.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You can only cancel your own bookings");
  }

  booking.status = "cancelled";
  await booking.save();
  return booking;
};

module.exports = {
  bookEvent,
  getBookings,
  cancelBooking,
};
