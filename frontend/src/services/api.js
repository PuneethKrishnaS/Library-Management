// services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "/api", // Proxied to backend server
  headers: {
    "Content-Type": "application/json",
  },
});

// Add interceptor to include JWT token in every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});

export default api;