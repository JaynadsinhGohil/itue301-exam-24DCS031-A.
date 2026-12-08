const express = require("express");
const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    return res.status(200).json({ success: true, hubs });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid hub ID" });
    }

    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: "Hub not found" });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    return res.status(200).json({ success: true, hub });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
