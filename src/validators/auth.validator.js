const { ROLES } = require("../constants/roles");

const validateRegistration = (req) => {
  const errors = [];
  const { name, email, password, role } = req.body;

  if (!name || name.length < 2) {
    errors.push("Name is required and must be at least 2 characters long");
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push("A valid email is required");
  }

  if (!password || password.length < 6) {
    errors.push("Password is required and must be at least 6 characters long");
  }

  if (role && !Object.values(ROLES).includes(role)) {
    errors.push(`Role must be one of: ${Object.values(ROLES).join(", ")}`);
  }

  return errors;
};

const validateLogin = (req) => {
  const errors = [];
  const { email, password } = req.body;

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push("A valid email is required");
  }

  if (!password) {
    errors.push("Password is required");
  }

  return errors;
};

module.exports = { validateRegistration, validateLogin };
