const { env } = require("../config/env");
const authService = require("../services/auth.service");

const setAuthCookie = (res, token) => {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
  });
};

const register = async (req, res) => {
  const result = await authService.register(req.body);
  setAuthCookie(res, result.token);
  res.status(201).json({
    message: "User registered successfully",
    data: result,
  });
};

const login = async (req, res) => {
  const result = await authService.login(req.body);
  setAuthCookie(res, result.token);
  res.status(200).json({
    message: "Login successful",
    data: result,
  });
};

module.exports = { register, login };
