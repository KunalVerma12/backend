const validateEventPayload = (req) => {
  const errors = [];
  const { title, description, location, date, capacity } = req.body;

  if (!title || title.length < 3) {
    errors.push("Title is required and must be at least 3 characters long");
  }

  if (!description) {
    errors.push("Description is required");
  }

  if (!location) {
    errors.push("Location is required");
  }

  if (!date || Number.isNaN(Date.parse(date))) {
    errors.push("A valid event date is required");
  }

  if (!Number.isInteger(capacity) || capacity < 1) {
    errors.push("Capacity must be an integer greater than 0");
  }

  return errors;
};

const validatePartialEventPayload = (req) => {
  const errors = [];
  const { title, description, location, date, capacity } = req.body;

  if (title !== undefined && title.length < 3) {
    errors.push("Title must be at least 3 characters long");
  }

  if (description !== undefined && !description) {
    errors.push("Description cannot be empty");
  }

  if (location !== undefined && !location) {
    errors.push("Location cannot be empty");
  }

  if (date !== undefined && Number.isNaN(Date.parse(date))) {
    errors.push("Date must be valid");
  }

  if (capacity !== undefined && (!Number.isInteger(capacity) || capacity < 1)) {
    errors.push("Capacity must be an integer greater than 0");
  }

  return errors;
};

module.exports = { validateEventPayload, validatePartialEventPayload };
