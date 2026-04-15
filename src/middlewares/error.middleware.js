const mongoose = require("mongoose");

const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
  });
};

const errorHandler = (error, req, res, next) => {
  const isValidationError = error instanceof mongoose.Error.ValidationError;
  const isCastError = error instanceof mongoose.Error.CastError;

  if (isValidationError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: "Duplicate value error",
      errors: Object.keys(error.keyPattern).map((key) => `${key} must be unique`),
    });
  }

  if (isCastError) {
    return res.status(400).json({
      message: `Invalid ${error.path}`,
    });
  }

  return res.status(error.statusCode || 500).json({
    message: error.message || "Internal server error",
    details: error.details,
  });
};

module.exports = { errorHandler, notFoundHandler };
