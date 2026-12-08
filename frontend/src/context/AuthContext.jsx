import { createContext, useContext, useState } from "react";

export const AuthContext = createContext(null);

const STORAGE_KEY = "swiftparcel_auth";

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer ?? null,
      token: parsed.token ?? null,
      role: parsed.role ?? parsed.customer?.role ?? null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  function login(payload, maybeToken) {
    let nextAuth;
    if (maybeToken !== undefined) {
      const customer = payload || null;
      const role = customer?.role || "customer";
      nextAuth = { customer, token: maybeToken, role };
    } else {
      const customer = payload?.customer ?? payload?.user ?? null;
      const token = payload?.token ?? null;
      const role = payload?.role ?? customer?.role ?? (token ? "customer" : null);
      nextAuth = { customer, token, role };
    }

    setAuth(nextAuth);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    } catch {
      // Ignore storage quota issues
    }
  }

  function logout() {
    const emptyAuth = { customer: null, token: null, role: null };
    setAuth(emptyAuth);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
