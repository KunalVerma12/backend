const validateBookingPayload = (req) => {
  const errors = [];
  const { seats } = req.body;

  if (!Number.isInteger(seats) || seats < 1) {
    errors.push("Seats must be an integer greater than 0");
  }

  return errors;
};

module.exports = { validateBookingPayload };
