const STATUS_COLOR_MAP = {
  booked: {
    label: "Booked",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    borderColor: "#bfdbfe",
  },
  "in-transit": {
    label: "In Transit",
    backgroundColor: "#ffedd5",
    color: "#c2410c",
    borderColor: "#fed7aa",
  },
  "out-for-delivery": {
    label: "Out For Delivery",
    backgroundColor: "#f3e8ff",
    color: "#7e22ce",
    borderColor: "#e9d5ff",
  },
  delivered: {
    label: "Delivered",
    backgroundColor: "#dcfce7",
    color: "#15803d",
    borderColor: "#bbf7d0",
  },
  cancelled: {
    label: "Cancelled",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    borderColor: "#cbd5e1",
  },
};

const TRACKER_STEPS = [
  { key: "booked", label: "Booked" },
  { key: "in-transit", label: "In Transit" },
  { key: "out-for-delivery", label: "Out For Delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originCity,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const activeStepIndex = TRACKER_STEPS.findIndex((step) => step.key === status);
  const isCancelled = status === "cancelled";

  return (
    <article className={isCancelled ? "parcel-card cancelled" : "parcel-card"}>
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        <span
          className="status-pill"
          style={{
            backgroundColor: badgeStyle.backgroundColor,
            color: badgeStyle.color,
            borderColor: badgeStyle.borderColor,
          }}
        >
          {badgeStyle.label}
        </span>
      </div>

      <hr className="dashed-divider" />

      <div className="parcel-route-row">
        <div>
          <p className="route-origin">{originCity ? `From ${originCity} to` : "Destination"}</p>
          <h2 className="route-destination">{destinationCity}</h2>
        </div>

        {serviceType === "express" && <span className="express-tag">EXPRESS</span>}
      </div>

      {!isCancelled && (
        <div className="parcel-stepper" aria-label="Parcel progress">
          {TRACKER_STEPS.map((step, index) => {
            const isDone = activeStepIndex > index;
            const isCurrent = activeStepIndex === index;
            return (
              <div className="stepper-item" key={step.key}>
                {index > 0 && (
                  <span
                    className={
                      activeStepIndex >= index ? "stepper-line active" : "stepper-line"
                    }
                  />
                )}
                <span
                  className={
                    isCurrent
                      ? "stepper-dot current"
                      : isDone
                        ? "stepper-dot done"
                        : "stepper-dot"
                  }
                />
                <span className={isCurrent ? "stepper-label current" : "stepper-label"}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <hr className="solid-divider" />

      <div className="parcel-metrics">
        <div>
          <span className="metric-label">Weight</span>
          <strong className="metric-value">{weightKg} kg</strong>
        </div>
        <div>
          <span className="metric-label">Service</span>
          <strong className="metric-value">
            {serviceType === "express" ? "Express" : "Standard"}
          </strong>
        </div>
        <div>
          <span className="metric-label">Charge</span>
          <strong className="metric-value">₹{charge}</strong>
        </div>
      </div>

      {status === "booked" && typeof onCancel === "function" && (
        <div className="parcel-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
