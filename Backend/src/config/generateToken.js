import crypto from "crypto"
import jwt from "jsonwebtoken"
import { config } from "./config.js"
import { redisClient } from "./redis.js"
import { User } from "../models/User.js"

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000
const MAX_ACTIVE_REFRESH_TOKENS = 10

const hashRefreshToken = (token) =>
    crypto.createHash("sha256").update(String(token)).digest("hex")

const getCookieOptions = (maxAge) => ({
    httpOnly: true,
    secure: config.env === "production",
    sameSite: config.env === "production" ? "none" : "lax",
    path: "/",
    ...(maxAge !== undefined ? { maxAge } : {}),
})

export const clearAuthCookies = (res) => {
    if (!res || !res.clearCookie) return
    const opts = getCookieOptions()
    res.clearCookie("accessToken", opts)
    res.clearCookie("refreshToken", opts)
}

export const generateToken = async (userId, res = null, customAccessExpiry = "15m") => {
    const idStr = userId.toString()

    const accessToken = jwt.sign(
        { userId: idStr, id: idStr },
        config.jwtSecret,
        { expiresIn: customAccessExpiry }
    )

    const refreshToken = jwt.sign(
        { userId: idStr, id: idStr },
        config.refreshSecret,
        { expiresIn: "7d" }
    )

    const refreshTokenKey = `refresh_token:${idStr}`
    await redisClient.setEx(refreshTokenKey, 7 * 24 * 60 * 60, refreshToken).catch((err) => {
        console.warn("Redis refresh token cache write skipped:", err.message)
    })

    // Persist hashed refresh token in MongoDB so sessions survive Redis restarts / Render cold wakes
    try {
        const now = new Date()
        const userDoc = await User.findById(idStr).select("+refreshTokenHashes")
        if (userDoc) {
            const active = (userDoc.refreshTokenHashes || [])
                .filter((entry) => entry.expiresAt && new Date(entry.expiresAt) > now)
                .slice(-(MAX_ACTIVE_REFRESH_TOKENS - 1))
            active.push({
                tokenHash: hashRefreshToken(refreshToken),
                expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
            })
            userDoc.refreshTokenHashes = active
            await userDoc.save()
        }
    } catch (err) {
        console.warn("MongoDB refresh token persistence warning:", err.message)
    }

    if (res && res.cookie) {
        res.cookie("accessToken", accessToken, getCookieOptions(15 * 60 * 1000))
        res.cookie("refreshToken", refreshToken, getCookieOptions(REFRESH_TTL_MS))
    }

    return { accessToken, refreshToken }
}

export const verifyAccessToken = (token) => {
    try {
        if (!token) return null
        const decoded = jwt.verify(token, config.jwtSecret)
        return decoded
    } catch {
        return null
    }
}

export const verifyRefreshToken = async (refreshToken) => {
    try {
        if (!refreshToken) return null
        const decoded = jwt.verify(refreshToken, config.refreshSecret)
        const id = decoded.userId || decoded.id
        const storedToken = await redisClient.get(`refresh_token:${id}`).catch(() => null)

        if (storedToken && storedToken === refreshToken) {
            return decoded
        }

        // Fallback to persistent hashed tokens in MongoDB across server restarts / multi-tab sessions
        const userDoc = await User.findById(id).select("+refreshTokenHashes")
        if (userDoc && Array.isArray(userDoc.refreshTokenHashes)) {
            const incomingHash = hashRefreshToken(refreshToken)
            const now = new Date()
            const matched = userDoc.refreshTokenHashes.some(
                (entry) =>
                    entry.tokenHash === incomingHash &&
                    entry.expiresAt &&
                    new Date(entry.expiresAt) > now
            )
            if (matched) {
                await redisClient
                    .setEx(`refresh_token:${id}`, 7 * 24 * 60 * 60, refreshToken)
                    .catch(() => {})
                return decoded
            }
        }

        return null
    } catch {
        return null
    }
}

export const generateAccessToken = (userId, res = null) => {
    const idStr = userId.toString()
    const accessToken = jwt.sign(
        { userId: idStr, id: idStr },
        config.jwtSecret,
        { expiresIn: "15m" }
    )

    if (res && res.cookie) {
        res.cookie("accessToken", accessToken, getCookieOptions(15 * 60 * 1000))
    }

    return accessToken
}

export const revokeRefreshToken = async (userId, specificRefreshToken = null) => {
    const idStr = userId.toString()
    await redisClient.del(`refresh_token:${idStr}`).catch(() => {})
    try {
        if (specificRefreshToken) {
            const incomingHash = hashRefreshToken(specificRefreshToken)
            await User.updateOne(
                { _id: idStr },
                { $pull: { refreshTokenHashes: { tokenHash: incomingHash } } }
            )
        } else {
            await User.updateOne(
                { _id: idStr },
                { $set: { refreshTokenHashes: [] } }
            )
        }
    } catch (err) {
        console.warn("MongoDB refresh token revocation warning:", err.message)
    }
}
