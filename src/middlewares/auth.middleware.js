const { env } = require("../config/env");
const User = require("../models/user.model");
const { ApiError } = require("../utils/apiError");
const { verifyToken } = require("../utils/jwt");

const getTokenFromCookie = (cookieHeader) => {
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((item) => item.trim());
  const authCookie = cookies.find((item) => item.startsWith(`${env.cookieName}=`));
  return authCookie ? authCookie.split("=")[1] : null;
};

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const tokenFromCookie = getTokenFromCookie(req.headers.cookie);
  const tokenFromHeader =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  const token = tokenFromHeader || tokenFromCookie;

  if (!token) {
    return next(new ApiError(401, "Authorization token is required"));
  }

  try {
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      return next(new ApiError(401, "User for this token no longer exists"));
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
    };

    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new ApiError(401, "Token expired. Please log in again."));
    }

    return next(new ApiError(401, "Invalid token"));
  }
};

module.exports = { authenticate };
