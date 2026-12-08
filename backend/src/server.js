require("dotenv").config();

const app = require("./app");
const mongoose = require("mongoose");
const { seedDefaultHubs } = require("./seed/defaultHubs");
require("./listeners/notificationListener");

const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGO_URI must be set");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set");
}

async function start() {
  await mongoose.connect(mongoUri);
  await seedDefaultHubs();
  app.listen(port, () => {
    console.info(`API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start API:", error);
  process.exitCode = 1;
});
