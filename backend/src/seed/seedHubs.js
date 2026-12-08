require("dotenv").config();

const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const { DEFAULT_HUBS } = require("./defaultHubs");

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

async function runSeed() {
  if (!mongoUri) {
    throw new Error("MONGO_URI must be set");
  }

  await mongoose.connect(mongoUri);
  for (const hub of DEFAULT_HUBS) {
    await Hub.updateOne({ name: hub.name }, { $setOnInsert: hub }, { upsert: true });
  }
  console.info("Hub seed complete");
  await mongoose.disconnect();
}

runSeed().catch((error) => {
  console.error("Failed to seed hubs:", error);
  process.exit(1);
});
