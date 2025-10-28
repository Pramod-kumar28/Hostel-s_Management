// src/utils/axiosClient.js
import axios from "axios";

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:8000").replace(/\/$/, "");

const axiosClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // keeps cookie-based auth working
  headers: { "Content-Type": "application/json" },
});

/**
 * Refresh handling helpers:
 * - ensures only one refresh request runs at a time
 * - lets other requests wait for the refresh to complete
 */
let isRefreshing = false;
let refreshPromise = null;
let subscribers = [];

function onRefreshed(token) {
  subscribers.forEach((cb) => cb(token));
  subscribers = [];
}

function subscribeToken(cb) {
  subscribers.push(cb);
}

/**
 * Try to refresh access token.
 * Supports two modes:
 *  - If you store a refresh token in localStorage (key 'refresh'), POST it to /auth/refresh
 *  - Fallback: call /auth/refresh with withCredentials:true (cookie-based refresh)
 *
 * Returns: Promise<string> resolves new access token
 */
async function doRefresh() {
  // if already running, return the same promise
  if (isRefreshing && refreshPromise) return refreshPromise;

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const refreshToken = localStorage.getItem("refresh");

      // Attempt 1: send refresh token in body if present
      if (refreshToken) {
        const r = await axios.post(
          `${API_BASE}/api/v1/auth/refresh`,
          { refresh: refreshToken },
          { headers: { "Content-Type": "application/json" }, withCredentials: true }
        );
        const newToken = r.data?.access || r.data?.access_token || null;
        if (newToken) {
          localStorage.setItem("token", newToken);
          console.info("🔁 Token refreshed (via body).");
          return newToken;
        }
      }

      // Attempt 2: call refresh endpoint with credentials (cookie-based flow)
      try {
        const r2 = await axios.post(`${API_BASE}/api/v1/auth/refresh`, null, { withCredentials: true });
        const newToken2 = r2.data?.access || r2.data?.access_token || null;
        if (newToken2) {
          localStorage.setItem("token", newToken2);
          console.info("🔁 Token refreshed (via cookie).");
          return newToken2;
        }
      } catch (e2) {
        // swallow and continue to final fail
        console.debug("cookie refresh attempt failed:", e2?.response?.status || e2.message);
      }

      // No token returned
      throw new Error("Refresh endpoint did not return a new access token");
    } finally {
      isRefreshing = false;
    }
  })();

  try {
    const token = await refreshPromise;
    refreshPromise = null;
    return token;
  } catch (err) {
    refreshPromise = null;
    throw err;
  }
}

/** Request interceptor: attach current access token if present */
axiosClient.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem("token");
      if (token) config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
    } catch (e) {
      // ignore
    }
    return config;
  },
  (err) => Promise.reject(err)
);

/** Response interceptor: handle 401/403 by refreshing token once and retrying */
axiosClient.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    const originalRequest = error?.config;

    // safety checks
    if (!originalRequest) return Promise.reject(error);
    if (originalRequest._retry) return Promise.reject(error); // don't retry more than once

    const status = error?.response?.status;

    if (status === 401 || status === 403) {
      // mark as retry attempt
      originalRequest._retry = true;

      try {
        // If a refresh is already in progress, wait for it rather than starting a new one
        if (isRefreshing) {
          const newToken = await new Promise((resolve, reject) => {
            subscribeToken((token) => {
              if (token) resolve(token);
              else reject(new Error("Refresh failed"));
            });
          });
          // attach token and retry
          originalRequest.headers = { ...(originalRequest.headers || {}), Authorization: `Bearer ${newToken}` };
          return axiosClient(originalRequest);
        }

        // start refresh
        const newToken = await doRefresh();
        // notify subscribers
        onRefreshed(newToken);

        // attach token and retry original request
        originalRequest.headers = { ...(originalRequest.headers || {}), Authorization: `Bearer ${newToken}` };
        return axiosClient(originalRequest);
      } catch (refreshErr) {
        // refresh failed -> clean up tokens and redirect to login
        console.error("Token refresh failed:", refreshErr);
        try {
          localStorage.removeItem("token");
          localStorage.removeItem("refresh");
        } catch (e) {}
        // optional: publish an event so app can react (logout UI)
        window.dispatchEvent(new CustomEvent("auth:logout", { detail: { reason: "refresh_failed" } }));
        // redirect to login
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;