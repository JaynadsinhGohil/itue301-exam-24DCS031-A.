const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

app.use((error, _req, res, _next) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: "An account with that email already exists" });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Invalid account data" });
  }

  console.error("Request failed:", error);
  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
