const eventService = require("../services/event.service");

const createEvent = async (req, res) => {
  const event = await eventService.createEvent(req.body, req.user);
  res.status(201).json({
    message: "Event created successfully",
    data: event,
  });
};

const getEvents = async (req, res) => {
  const result = await eventService.getEvents(req.query);
  res.status(200).json(result);
};

const getEventById = async (req, res) => {
  const event = await eventService.getEventById(req.params.eventId);
  res.status(200).json({ data: event });
};

const updateEvent = async (req, res) => {
  const event = await eventService.updateEvent(req.params.eventId, req.body, req.user);
  res.status(200).json({
    message: "Event updated successfully",
    data: event,
  });
};

const deleteEvent = async (req, res) => {
  await eventService.deleteEvent(req.params.eventId, req.user);
  res.status(200).json({
    message: "Event deleted successfully",
  });
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
