const express = require("express");
const cors = require("cors");
const path = require("path");

const { apiLimiter } = require("./middlewares/rateLimiter.middleware");
const { errorHandler, notFoundHandler } = require("./middlewares/error.middleware");
const { sanitizeRequest } = require("./middlewares/sanitize.middleware");
const routes = require("./routes");

const app = express();
const publicPath = path.join(__dirname, "..", "public");

app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(sanitizeRequest);
app.use(apiLimiter);
app.use(express.static(publicPath));

app.get("/health", (req, res) => {
  res.status(200).json({
    message: "Backend API is running.",
    docs: "/api/v1/docs",
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(publicPath, "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(publicPath, "register.html"));
});

app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(publicPath, "dashboard.html"));
});

app.use("/api/v1", routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
