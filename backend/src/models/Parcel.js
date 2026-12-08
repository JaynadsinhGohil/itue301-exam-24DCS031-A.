const mongoose = require("mongoose");

const PARCEL_STATUSES = [
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hub",
      required: true,
    },
    destinationCity: {
      type: String,
      required: true,
      trim: true,
    },
    weightKg: {
      type: Number,
      required: true,
      min: 0.1,
      max: 30,
    },
    serviceType: {
      type: String,
      enum: ["standard", "express"],
      required: true,
    },
    charge: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: PARCEL_STATUSES,
      default: "booked",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Parcel", parcelSchema);
