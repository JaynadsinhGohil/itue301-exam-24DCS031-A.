import { useState } from "react";
import ParcelCard from "../components/ParcelCard.jsx";
import { INITIAL_SAMPLE_PARCELS } from "../utils/demoParcels.js";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "booked", label: "booked" },
  { value: "in-transit", label: "in-transit" },
  { value: "out-for-delivery", label: "out-for-delivery" },
  { value: "delivered", label: "delivered" },
  { value: "cancelled", label: "cancelled" },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_SAMPLE_PARCELS);
  const [statusFilter, setStatusFilter] = useState("all");

  function handleCancel(trackingId) {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: "cancelled" } : parcel
      )
    );
  }

  const visibleParcels =
    statusFilter === "all"
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <main className="page-shell">
      <div className="page-header parcels-header">
        <h1 className="page-title">My parcels</h1>

        <div className="filter-group">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visibleParcels.length === 0 ? (
        <div className="empty-state">No parcels found for the selected status.</div>
      ) : (
        <section className="parcels-grid" aria-label="Customer parcels">
          {visibleParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              originCity={parcel.originHubId?.city}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
}
