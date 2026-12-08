import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../utils/api.js";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "booked", label: "booked" },
  { value: "in-transit", label: "in-transit" },
  { value: "out-for-delivery", label: "out-for-delivery" },
  { value: "delivered", label: "delivered" },
  { value: "cancelled", label: "cancelled" },
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let isMounted = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError("");

      try {
        const { response, data } = await apiRequest("/api/v1/parcels/my", {
          method: "GET",
          token,
        });

        if (response.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        if (!response.ok) {
          if (isMounted) {
            setError("Unable to load your parcels. Please try again.");
          }
          return;
        }

        if (isMounted) {
          setParcels(Array.isArray(data.parcels) ? data.parcels : []);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load your parcels. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(parcelId) {
    setCancelError("");

    try {
      const { response, data } = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
        method: "PATCH",
        token,
      });

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      if (!response.ok || !data.parcel) {
        setCancelError(data.message || "Unable to cancel parcel. Please try again.");
        return;
      }

      setParcels((prev) =>
        prev.map((parcel) => (parcel._id === data.parcel._id ? data.parcel : parcel)),
      );
    } catch {
      setCancelError("Unable to cancel parcel. Please try again.");
    }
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

      {cancelError && (
        <p className="form-error" role="alert" style={{ marginBottom: "16px" }}>
          {cancelError}
        </p>
      )}

      {loading ? (
        <div className="empty-state">
          <p className="loading-text">Loading your parcels…</p>
        </div>
      ) : error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : visibleParcels.length === 0 ? (
        <div className="empty-state">No parcels found for the selected status.</div>
      ) : (
        <section className="parcels-grid" aria-label="Customer parcels">
          {visibleParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              originCity={parcel.originHubId?.city}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={() => handleCancel(parcel._id)}
            />
          ))}
        </section>
      )}
    </main>
  );
}
