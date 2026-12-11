import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
  headers: { "Content-Type": "application/json" },
  timeout: 15000
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("moneta_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  r => r,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem("moneta_token");
      localStorage.removeItem("moneta_user");
      window.dispatchEvent(new Event("moneta:unauthorized"));
    }
    return Promise.reject(error);
  }
);
export const unwrap = (data) => data?.items ?? data?.data ?? data;
export default api;
