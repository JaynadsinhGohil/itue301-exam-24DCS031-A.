const express = require("express");
const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const parcelEvents = require("../events/parcelEvents");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const router = express.Router();

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  const multiplier = serviceType === "express" ? 1.5 : 1;
  return Math.round(baseCharge * multiplier);
}

router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      let hub;
      if (originHubId) {
        if (!mongoose.isValidObjectId(originHubId)) {
          return res.status(400).json({
            success: false,
            message: "Origin hub does not exist or is not operational",
          });
        }
        hub = await Hub.findById(originHubId);
        if (!hub || !hub.isOperational) {
          return res.status(400).json({
            success: false,
            message: "Origin hub does not exist or is not operational",
          });
        }
      } else {
        hub = await Hub.findOne({ isOperational: true }).sort({ createdAt: 1 });
        if (!hub) {
          return res.status(400).json({
            success: false,
            message: "Origin hub does not exist or is not operational",
          });
        }
      }

      const parcel = await Parcel.create({
        trackingId: generateTrackingId(),
        customerId: req.user.id,
        originHubId: hub._id,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge: calculateCharge(weightKg, serviceType),
        status: "booked",
      });

      await parcel.populate("originHubId", "name city");
      const customer = await Customer.findById(req.user.id).select("email").lean();

      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer?.email || "",
      });

      return res.status(201).json({ success: true, parcel });
    } catch (error) {
      return next(error);
    }
  },
);

router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate("originHubId", "name city")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, parcels });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/cancel", authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: "Parcel not found" });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only cancel your own parcel",
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status`,
      });
    }

    parcel.status = "cancelled";
    await parcel.save();
    await parcel.populate("originHubId", "name city");

    return res.status(200).json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/status", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: "Parcel not found" });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex >= FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Parcel cannot advance from '${parcel.status}' status`,
      });
    }

    const requestedStatus = req.body?.status;
    let nextStatus;

    if (requestedStatus !== undefined) {
      const nextIndex = FLOW.indexOf(requestedStatus);
      if (nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${parcel.status}' to '${requestedStatus}'`,
        });
      }
      nextStatus = requestedStatus;
    } else {
      nextStatus = FLOW[currentIndex + 1];
    }

    parcel.status = nextStatus;
    await parcel.save();
    await parcel.populate("originHubId", "name city");

    return res.status(200).json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
