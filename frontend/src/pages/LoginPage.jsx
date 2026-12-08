import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../utils/api.js";

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (token) {
    return <Navigate to={role === "agent" ? "/agent" : "/my-parcels"} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }

    if (mode === "register") {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === "register" ? "/api/v1/auth/register" : "/api/v1/auth/login";
      const payload =
        mode === "register"
          ? {
              name: name.trim(),
              phone: phone.trim(),
              email: trimmedEmail,
              password,
            }
          : { email: trimmedEmail, password };

      const { response, data } = await apiRequest(endpoint, {
        method: "POST",
        body: payload,
      });

      if (!response.ok) {
        setError(data.message || "Authentication failed. Please try again.");
        return;
      }

      login(data.user, data.token);
      navigate(data.user?.role === "agent" ? "/agent" : "/my-parcels");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-container">
        <section className="hero-panel">
          <h1 className="hero-title">Know where your parcel is.</h1>
          <p className="hero-subtitle">
            Book a pickup from your nearest hub and follow it to the door.
          </p>

          <div className="hero-stepper" aria-hidden="true">
            <div className="hero-step">
              <span className="hero-dot done" />
              <span>Booked</span>
            </div>
            <span className="hero-line done" />
            <div className="hero-step">
              <span className="hero-dot current" />
              <strong>In Transit</strong>
            </div>
            <span className="hero-line" />
            <div className="hero-step">
              <span className="hero-dot" />
              <span>Out For Delivery</span>
            </div>
            <span className="hero-line" />
            <div className="hero-step">
              <span className="hero-dot" />
              <span>Delivered</span>
            </div>
          </div>
        </section>

        <section className="auth-card">
          <h2 className="auth-heading">
            {mode === "login" ? "Log in" : "Create an account"}
          </h2>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === "register" && (
              <>
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input
                    id="name"
                    type="text"
                    placeholder="Priya Shah"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="primary-btn" disabled={submitting}>
              {submitting
                ? "Please wait…"
                : mode === "login"
                  ? "Log in"
                  : "Create account"}
            </button>
          </form>

          <button
            type="button"
            className="auth-toggle"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login"
              ? "New here? Create an account"
              : "Already have an account? Log in"}
          </button>
        </section>
      </div>
    </main>
  );
}
