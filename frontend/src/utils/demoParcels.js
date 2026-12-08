export const SAMPLE_HUBS = [
  { _id: "hub-anand", name: "Anand Central", city: "Anand", pincode: "388001", isOperational: true },
  { _id: "hub-ahmedabad", name: "Ahmedabad West", city: "Ahmedabad", pincode: "380015", isOperational: true },
  { _id: "hub-vadodara", name: "Vadodara Junction", city: "Vadodara", pincode: "390001", isOperational: true },
];

export const INITIAL_SAMPLE_PARCELS = [
  {
    _id: "sample-1",
    trackingId: "SP17967148213",
    originHubId: { _id: "hub-anand", name: "Anand Central", city: "Anand" },
    destinationCity: "Surat",
    weightKg: 2,
    serviceType: "express",
    charge: 135,
    status: "booked",
  },
  {
    _id: "sample-2",
    trackingId: "SP17967248213",
    originHubId: { _id: "hub-anand", name: "Anand Central", city: "Anand" },
    destinationCity: "Ahmedabad",
    weightKg: 5,
    serviceType: "standard",
    charge: 150,
    status: "in-transit",
  },
  {
    _id: "sample-3",
    trackingId: "SP17967348213",
    originHubId: { _id: "hub-anand", name: "Anand Central", city: "Anand" },
    destinationCity: "Rajkot",
    weightKg: 1.5,
    serviceType: "express",
    charge: 120,
    status: "out-for-delivery",
  },
  {
    _id: "sample-4",
    trackingId: "SP17967448213",
    originHubId: { _id: "hub-anand", name: "Anand Central", city: "Anand" },
    destinationCity: "Vadodara",
    weightKg: 3,
    serviceType: "standard",
    charge: 110,
    status: "cancelled",
  },
];
