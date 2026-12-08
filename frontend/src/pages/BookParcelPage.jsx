import { useState } from "react";
import { SAMPLE_HUBS } from "../utils/demoParcels.js";

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(SAMPLE_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState("Surat");
  const [weightKg, setWeightKg] = useState("2");
  const [serviceType, setServiceType] = useState("express");
  const [bookedTrackingId, setBookedTrackingId] = useState("");
  const [error, setError] = useState("");

  const numericWeight = Number(weightKg);
  const hasValidWeight = Number.isFinite(numericWeight) && numericWeight > 0;
  const estimatedCharge = hasValidWeight
    ? Math.round((50 + 20 * numericWeight) * (serviceType === "express" ? 1.5 : 1))
    : 0;

  const selectedHub = SAMPLE_HUBS.find((hub) => hub._id === originHubId) || SAMPLE_HUBS[0];

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!destinationCity.trim()) {
      setError("Please enter a destination city.");
      return;
    }

    if (!hasValidWeight || numericWeight < 0.1 || numericWeight > 30) {
      setError("Weight must be between 0.1 kg and 30 kg.");
      return;
    }

    const generatedId = `SP${Date.now()}${Math.floor(10 + Math.random() * 90)}`;
    setBookedTrackingId(generatedId);
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <h1 className="page-title">Book a parcel</h1>
      </div>

      <div className="book-grid">
        <section className="surface-card">
          <form onSubmit={handleSubmit} className="book-form">
            <div className="field">
              <label htmlFor="originHub">Origin hub</label>
              <select
                id="originHub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
              >
                {SAMPLE_HUBS.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name}, {hub.city}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="destinationCity">Destination city</label>
              <input
                id="destinationCity"
                type="text"
                placeholder="Enter destination city"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                placeholder="e.g. 2"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <span className="field-label">Service type</span>
              <div className="service-options" role="radiogroup" aria-label="Service type">
                <button
                  type="button"
                  role="radio"
                  aria-checked={serviceType === "standard"}
                  className={serviceType === "standard" ? "service-option active" : "service-option"}
                  onClick={() => setServiceType("standard")}
                >
                  <strong>Standard</strong>
                  <span>Base rate</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={serviceType === "express"}
                  className={serviceType === "express" ? "service-option active" : "service-option"}
                  onClick={() => setServiceType("express")}
                >
                  <strong>Express</strong>
                  <span>1.5 × base rate</span>
                </button>
              </div>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="primary-btn">
              Book parcel
            </button>

            {bookedTrackingId && (
              <div className="booking-success" role="status">
                Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong>
              </div>
            )}
          </form>
        </section>

        <aside className="estimate-card">
          <div className="estimate-top">
            <div>
              <p className="route-origin">From {selectedHub.city} to</p>
              <h2 className="route-destination">
                {destinationCity.trim() || "Destination city"}
              </h2>
            </div>
            {serviceType === "express" && <span className="express-tag">EXPRESS</span>}
          </div>

          <hr className="solid-divider" />

          <p className="estimate-label">Estimated charge: ₹{estimatedCharge}</p>
          <p className="estimate-amount">₹{estimatedCharge}</p>
          <p className="estimate-note">
            ₹50 + ₹20 per kg, × 1.5 for express. The server confirms the final charge.
          </p>
        </aside>
      </div>
    </main>
  );
}
