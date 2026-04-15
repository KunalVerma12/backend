const { ApiError } = require("../utils/apiError");
const { ROLES } = require("../constants/roles");

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required"));
  }

  if (req.user.role === ROLES.ADMIN) {
    return next();
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, "You do not have permission to perform this action"));
  }

  return next();
};

module.exports = { authorize };
