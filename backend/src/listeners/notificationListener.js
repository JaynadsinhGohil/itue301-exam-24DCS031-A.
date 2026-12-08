const parcelEvents = require("../events/parcelEvents");

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on("parcel-booked", async (payload) => {
  try {
    if (!payload || !payload.trackingId) {
      throw new Error("Missing trackingId in parcel-booked event payload");
    }

    console.info(
      `[NOTIFY] start ${new Date().toISOString()} | trackingId=${payload.trackingId} | destination=${payload.destinationCity} | email=${payload.email || "unknown"}`,
    );

    await delay(2000);

    console.info(
      `[NOTIFY] done ${new Date().toISOString()} | SMS notification sent for ${payload.trackingId}`,
    );
  } catch (error) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | ${error.message}`);
  }
});
