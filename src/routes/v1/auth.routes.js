const express = require("express");

const authController = require("../../controllers/auth.controller");
const { asyncHandler } = require("../../utils/asyncHandler");
const { validate } = require("../../middlewares/validation.middleware");
const { validateRegistration, validateLogin } = require("../../validators/auth.validator");

const router = express.Router();

router.post("/register", validate(validateRegistration), asyncHandler(authController.register));
router.post("/login", validate(validateLogin), asyncHandler(authController.login));

module.exports = router;
