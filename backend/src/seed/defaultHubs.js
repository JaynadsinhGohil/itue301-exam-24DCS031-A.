const Hub = require("../models/Hub");

const DEFAULT_HUBS = [
  { name: "Anand Central", city: "Anand", pincode: "388001", isOperational: true },
  { name: "Ahmedabad West", city: "Ahmedabad", pincode: "380015", isOperational: true },
  { name: "Vadodara Junction", city: "Vadodara", pincode: "390001", isOperational: true },
  { name: "Surat South", city: "Surat", pincode: "395003", isOperational: false },
];

async function seedDefaultHubs() {
  const existingCount = await Hub.countDocuments();
  if (existingCount === 0) {
    await Hub.insertMany(DEFAULT_HUBS);
    console.info("Seeded default SwiftParcel hubs");
  }
}

module.exports = { DEFAULT_HUBS, seedDefaultHubs };
