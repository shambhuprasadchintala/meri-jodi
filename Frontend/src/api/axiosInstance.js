import axios from "axios"
import { API_BASE_URL, API_TIMEOUT_MS } from "./apiConfig.js"
import { refreshAccessToken, clearAuthSession } from "./tokenRefresh.js"

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  withCredentials: true,
})

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/")
    ) {
      originalRequest._retry = true
      try {
        const newToken = await refreshAccessToken()
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return axiosInstance(originalRequest)
      } catch (refreshErr) {
        const refreshStatus = refreshErr?.response?.status
        // Only force logout when the refresh token is rejected (401/403), not on transient network/wake errors
        if (refreshStatus === 401 || refreshStatus === 403 || !refreshErr?.response) {
          if (refreshStatus === 401 || refreshStatus === 403) {
            clearAuthSession()
            if (
              typeof window !== "undefined" &&
              window.location.pathname !== "/login" &&
              window.location.pathname !== "/signup"
            ) {
              window.location.href = "/login"
            }
          }
        }
        return Promise.reject(refreshErr)
      }
    }
    return Promise.reject(error)
  }
)

export default axiosInstance
