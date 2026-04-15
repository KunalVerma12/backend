const Booking = require("../models/booking.model");
const Event = require("../models/event.model");
const { ROLES } = require("../constants/roles");
const { ApiError } = require("../utils/apiError");
const { getPagination } = require("../utils/pagination");

const createEvent = async (payload, actor) => {
  return Event.create({
    ...payload,
    createdBy: actor.id,
  });
};

const getEvents = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.search) {
    filter.title = { $regex: query.search, $options: "i" };
  }

  const [items, total] = await Promise.all([
    Event.find(filter)
      .populate("createdBy", "name email role")
      .sort({ date: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Event.countDocuments(filter),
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

const getEventById = async (eventId) => {
  const event = await Event.findById(eventId).populate("createdBy", "name email role");
  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  return event;
};

const updateEvent = async (eventId, payload, actor) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  const isOwner = event.createdBy.toString() === actor.id;
  const isAdmin = actor.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You can only update your own events");
  }

  Object.assign(event, payload);
  await event.save();
  return event;
};

const deleteEvent = async (eventId, actor) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  const isOwner = event.createdBy.toString() === actor.id;
  const isAdmin = actor.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You can only delete your own events");
  }

  await Promise.all([
    event.deleteOne(),
    Booking.deleteMany({ event: eventId }),
  ]);
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
