import axios from "axios"
import { AUTH_BASE_URL, API_TIMEOUT_MS } from "./apiConfig.js"

let activeRefreshPromise = null

export const refreshAccessToken = async () => {
  if (activeRefreshPromise) {
    return activeRefreshPromise
  }

  activeRefreshPromise = (async () => {
    const storedRefreshToken = localStorage.getItem("refreshToken")
    const refreshRes = await axios.post(
      `${AUTH_BASE_URL}/refresh`,
      storedRefreshToken ? { refreshToken: storedRefreshToken } : {},
      { withCredentials: true, timeout: API_TIMEOUT_MS }
    )

    const payload = refreshRes.data?.data ?? refreshRes.data
    const newToken = payload?.token || payload?.accessToken
    const newRefreshToken = payload?.refreshToken

    if (!newToken) {
      const err = new Error("Unable to refresh authentication session")
      err.response = { status: 401 }
      throw err
    }

    localStorage.setItem("token", newToken)
    if (newRefreshToken) {
      localStorage.setItem("refreshToken", newRefreshToken)
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:refreshed", { detail: { token: newToken } }))
    }

    return newToken
  })().finally(() => {
    activeRefreshPromise = null
  })

  return activeRefreshPromise
}

export const clearAuthSession = () => {
  localStorage.removeItem("token")
  localStorage.removeItem("refreshToken")
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("auth:logout"))
  }
}
