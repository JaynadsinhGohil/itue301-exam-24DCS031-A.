const cors = require("cors");
const express = require("express");
const requestLogger = require("./middleware/requestLogger");
const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

const app = express();

app.use(requestLogger);
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    exposedHeaders: ["X-Cache"],
  }),
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || error.keyValue || {})[0];
    const message =
      duplicateField === "email"
        ? "An account with that email already exists"
        : `Duplicate value for ${duplicateField || "unique field"}`;
    return res.status(409).json({
      success: false,
      message,
    });
  }

  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors || {}).map((err) => err.message);
    return res.status(400).json({
      success: false,
      message: errors.join("; ") || "Validation failed",
      errors,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${error.path || "resource"} ID`,
    });
  }

  console.error("Unhandled request error:", error.message);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

module.exports = app;
