const ALLOWED_SERVICE_TYPES = new Set(["standard", "express"]);

function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== "string" || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: "destinationCity must be a non-empty string",
    });
  }

  if (
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg < 0.1 ||
    weightKg > 30
  ) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a number between 0.1 and 30",
    });
  }

  if (typeof serviceType !== "string" || !ALLOWED_SERVICE_TYPES.has(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'",
    });
  }

  return next();
}

module.exports = validateParcel;
