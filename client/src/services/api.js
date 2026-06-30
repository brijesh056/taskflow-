import axios from "axios";

// Set VITE_API_URL in a .env file when deploying (e.g. your Render backend URL)
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach the JWT to every request, if we have one (remember-me uses localStorage, otherwise sessionStorage)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("taskflow_token") || sessionStorage.getItem("taskflow_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is invalid/expired, kick the user back to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("taskflow_token");
      localStorage.removeItem("taskflow_user");
      sessionStorage.removeItem("taskflow_token");
      sessionStorage.removeItem("taskflow_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
