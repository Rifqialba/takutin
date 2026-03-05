import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/*
 * Tambahkan access token jika ada
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = Cookies.get("accessToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * Handle:
 * - 401 karena token expired
 * - Refresh token
 * - Redirect hanya untuk endpoint protected
 */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<any>) => {
    const originalRequest: any = error.config;

    // Jika bukan 401 → langsung reject
    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Hindari infinite loop
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = Cookies.get("refreshToken");

    // Kalau tidak ada refresh token → jangan paksa login untuk public endpoint
    if (!refreshToken) {
      return Promise.reject(error);
    }

    try {
      // Coba refresh token
      const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, { refreshToken });

      const { accessToken } = response.data.data;

      // Simpan access token baru
      Cookies.set("accessToken", accessToken, { expires: 7 });

      // Update header dan retry request awal
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      // Refresh gagal → hapus semua token
      Cookies.remove("accessToken");
      Cookies.remove("refreshToken");

      /**
       *
       * Redirect hanya jika request memang protected
       *
       */
      if (originalRequest.headers?.Authorization) {
        window.location.href = "/login";
      }

      return Promise.reject(refreshError);
    }
  },
);
