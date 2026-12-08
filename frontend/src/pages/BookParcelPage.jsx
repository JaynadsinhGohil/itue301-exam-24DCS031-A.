import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../utils/api.js";

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("Surat");
  const [weightKg, setWeightKg] = useState("2");
  const [serviceType, setServiceType] = useState("express");
  const [bookedTrackingId, setBookedTrackingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadHubs() {
      setHubsLoading(true);
      try {
        const { response, data } = await apiRequest("/api/v1/hubs");
        if (!response.ok) {
          if (isMounted) {
            setError(data.message || "Unable to load origin hubs.");
          }
          return;
        }

        const loadedHubs = Array.isArray(data.hubs) ? data.hubs : [];
        if (isMounted) {
          setHubs(loadedHubs);
          const firstOperational =
            loadedHubs.find((hub) => hub.isOperational) || loadedHubs[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (isMounted) {
          setError("Unable to load origin hubs.");
        }
      } finally {
        if (isMounted) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();

    return () => {
      isMounted = false;
    };
  }, []);

  const numericWeight = Number(weightKg);
  const hasValidWeight = Number.isFinite(numericWeight) && numericWeight > 0;
  const estimatedCharge = hasValidWeight
    ? Math.round((50 + 20 * numericWeight) * (serviceType === "express" ? 1.5 : 1))
    : 0;

  const selectedHub = hubs.find((hub) => hub._id === originHubId) || hubs[0];

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBookedTrackingId("");

    if (!destinationCity.trim()) {
      setError("Please enter a destination city.");
      return;
    }

    if (!hasValidWeight || numericWeight < 0.1 || numericWeight > 30) {
      setError("Weight must be between 0.1 kg and 30 kg.");
      return;
    }

    setSubmitting(true);
    try {
      const { response, data } = await apiRequest("/api/v1/parcels", {
        method: "POST",
        token,
        body: {
          ...(originHubId ? { originHubId } : {}),
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
      });

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      if (!response.ok || !data.parcel) {
        setError(data.message || "Unable to book parcel. Please try again.");
        return;
      }

      setBookedTrackingId(data.parcel.trackingId);
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
                disabled={hubsLoading || hubs.length === 0}
              >
                {hubsLoading ? (
                  <option value="">Loading hubs…</option>
                ) : hubs.length === 0 ? (
                  <option value="">No hubs available</option>
                ) : (
                  hubs.map((hub) => (
                    <option
                      key={hub._id}
                      value={hub._id}
                      disabled={!hub.isOperational}
                    >
                      {hub.name}, {hub.city}
                      {!hub.isOperational ? " (Unavailable)" : ""}
                    </option>
                  ))
                )}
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

            <button
              type="submit"
              className="primary-btn"
              disabled={submitting || hubsLoading}
            >
              {submitting ? "Booking…" : "Book parcel"}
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
              <p className="route-origin">
                From {selectedHub ? selectedHub.city : "Origin hub"} to
              </p>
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
