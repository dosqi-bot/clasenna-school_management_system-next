import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:1608/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Tambahkan Interceptor untuk menangkap Error secara Global
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Jika errornya adalah 401 (Unauthorized / Token Expired)
    if (error.response && error.response.status === 401) {
      
      // 1. Hapus data user dari LocalStorage
      localStorage.removeItem("user_data");
      
      // 2. Hapus Cookie token secara paksa
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
      
      // 3. Arahkan ke halaman login
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);

export default api;