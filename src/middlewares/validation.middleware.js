const { ApiError } = require("../utils/apiError");

const validate = (schema) => (req, res, next) => {
  const errors = schema(req);

  if (errors.length) {
    return next(new ApiError(400, "Validation failed", errors));
  }

  return next();
};

module.exports = { validate };
