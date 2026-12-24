import axios, { AxiosInstance, AxiosResponse } from "axios";

// Navigation singleton for use outside React components
let navigationCallback: ((path: string) => void) | null = null;

export const setNavigationCallback = (callback: (path: string) => void) => {
  navigationCallback = callback;
};

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error(
    "VITE_API_BASE_URL environment variable is required. Please set it in your .env file (e.g., VITE_API_BASE_URL=http://localhost:4000/api)",
  );
}

// Create axios instance with base configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 seconds timeout
  withCredentials: true, // Enable sending/receiving cookies in cross-origin requests
  // Hide the request body when an error is serialized for logs, because it can
  // contain a password. Use "data": the body is a JSON string, so "password"
  // has no effect here.
  redact: ["data"],
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access — clear persisted user data
      localStorage.removeItem("user");
      // Only redirect if not already on auth pages. The OAuth consent page
      // handles its own logged-out state (redirect to login while preserving
      // request_id), so skip the blind redirect there.
      if (
        window.location.pathname !== "/" &&
        !window.location.pathname.includes("/login") &&
        !window.location.pathname.includes("/register") &&
        !window.location.pathname.includes("/oauth/consent")
      ) {
        if (navigationCallback) {
          navigationCallback("/login");
        } else {
          // Fallback to window.location if navigation callback is not set
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

export { apiClient };
