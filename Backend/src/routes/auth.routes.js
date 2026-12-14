import express from "express"
import authService from "../services/auth.service.js"
import { authenticate, attachUser } from "../middlewares/auth.js"
import { sanitizeBody } from "../middlewares/sanitize.js"
import ApiResponse from "../utils/ApiResponse.js"
import { User } from "../models/User.js"
import { redisClient } from "../config/redis.js"
import {
    registerSchema,
    loginSchema,
    verifyOtpSchema,
    resendOtpSchema,
    googleAuthSchema,
} from "../config/zod.js"
import { verifyAccessToken, verifyRefreshToken } from "../config/generateToken.js"

const router = express.Router()

// Helper to format Zod error messages
const formatZodError = (validation) => {
    if (!validation.success) {
        const issues = validation.error.issues || []
        const firstMessage = issues[0]?.message || "Validation failed"
        const errors = issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
        }))
        return { message: firstMessage, errors }
    }
    return null
}

/**
 * POST /api/auth/register
 * Register a new user:
 * Validates input, hashes password, stores pending user in Redis (10 min), and sends 6-digit SMS OTP via Twilio Verify.
 */
router.post("/register", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const validation = registerSchema.safeParse(req.body)
        const errorDetails = formatZodError(validation)
        if (errorDetails) {
            return apiResponse.error(errorDetails.message, 400)
        }

        const { name, email, password, phone, gender, location } = validation.data
        const reqIp = req.ip || req.connection?.remoteAddress || "127.0.0.1"

        const result = await authService.registerUser({
            name,
            email,
            password,
            phone,
            gender,
            location,
            res,
            reqIp,
        })

        return apiResponse.success(result, result.message, 201)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

/**
 * GET /api/auth/verify/:token
 * POST /api/auth/verify/:token
 * POST /api/auth/verify-registration
 * Verify SMS OTP or registration token from Redis, create user + profile in MongoDB, issue dual tokens & set cookies.
 */
const handleRegistrationVerification = async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const token = req.params.token || req.body?.token || req.body?.otp || req.body?.code
        const emailOrPhone = req.body?.phone || req.body?.mobile || req.body?.email || req.query?.phone || req.query?.email
        if (!token) {
            return apiResponse.error("Verification code or token is required", 400)
        }

        const result = await authService.verifyEmailToken(token, res, emailOrPhone)
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
}

router.get("/verify/:token", sanitizeBody, handleRegistrationVerification)
router.post("/verify/:token", sanitizeBody, handleRegistrationVerification)
router.post("/verify-registration", sanitizeBody, handleRegistrationVerification)

/**
 * POST /api/auth/admin-login
 * Direct administrator login with email and password (no OTP required for admin access).
 */
router.post("/admin-login", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return apiResponse.error("Admin email and password are required", 400)
        }

        const result = await authService.adminLogin({ email, password, res })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 401)
    }
})

/**
 * POST /api/auth/login
 * Step 1 of Login:
 * Validates phone / email & password, generates 6-digit OTP, stores in Redis, and sends SMS OTP via Twilio Verify.
 */
router.post("/login", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const validation = loginSchema.safeParse(req.body)
        const errorDetails = formatZodError(validation)
        if (errorDetails) {
            return apiResponse.error(errorDetails.message, 400)
        }

        const { phone, email, identifier, password } = validation.data
        const reqIp = req.ip || req.connection?.remoteAddress || "127.0.0.1"

        const result = await authService.loginUser({
            phone: phone || req.body?.phone || req.body?.mobile,
            email: email || req.body?.email,
            identifier: identifier || req.body?.identifier,
            password,
            res,
            reqIp,
        })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

/**
 * POST /api/auth/verify
 * POST /api/auth/verify-otp
 * Step 2 of Login / Registration:
 * Verifies SMS OTP via Twilio Verify / Redis, issues dual JWT tokens (Access + Refresh), sets HTTP-only cookies, and returns user.
 */
const handleVerifyOtp = async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const phone = req.body?.phone || req.body?.mobile
        const email = req.body?.email
        const otp = req.body?.otp || req.body?.code || req.body?.token

        if (!otp) {
            return apiResponse.error("Verification code is required", 400)
        }

        // If request provides token or phone without password login state, attempt registration verification first
        if (req.body?.token || (phone && !email)) {
            try {
                const regResult = await authService.verifyEmailToken(otp, res, phone || email)
                return apiResponse.success(regResult, regResult.message, 200)
            } catch (_err) {
                // If not pending registration, proceed to login verification
            }
        }

        const result = await authService.verifyLoginOtp({ phone, email, otp, res })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
}

router.post("/verify", sanitizeBody, handleVerifyOtp)
router.post("/verify-otp", sanitizeBody, handleVerifyOtp)

/**
 * POST /api/auth/resend-otp
 * Resend SMS OTP code to phone via Twilio Verify with 30s rate limit.
 */
router.post("/resend-otp", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const validation = resendOtpSchema.safeParse(req.body)
        const errorDetails = formatZodError(validation)
        if (errorDetails) {
            return apiResponse.error(errorDetails.message, 400)
        }

        const { phone, email } = validation.data
        const reqIp = req.ip || req.connection?.remoteAddress || "127.0.0.1"

        const result = await authService.resendLoginOtp({
            phone: phone || req.body?.phone || req.body?.mobile,
            email: email || req.body?.email,
            reqIp,
        })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

/**
 * POST /api/auth/google
 * Google OAuth Login / Registration:
 * Verifies Google ID token, finds or creates User + Profile, issues tokens and sets cookies.
 */
router.post("/google", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const validation = googleAuthSchema.safeParse(req.body)
        const errorDetails = formatZodError(validation)
        if (errorDetails) {
            return apiResponse.error(errorDetails.message, 400)
        }

        const { idToken, credential, accessToken, email, name, googleId, avatar, phone } = validation.data
        const result = await authService.googleAuth({
            idToken,
            credential,
            accessToken,
            email,
            name,
            googleId,
            avatar,
            phone: phone || req.body?.phone || req.body?.mobile,
            res,
        })

        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

/**
 * POST /api/auth/refresh
 * Refresh Access Token using Refresh Token from cookies or request body.
 */
router.post("/refresh", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const refreshToken = req.body?.refreshToken || req.cookies?.refreshToken
        const result = await authService.refreshUserToken({ refreshToken, res })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 401)
    }
})

/**
 * POST /api/auth/logout
 * Log out user, revoke refresh token from Redis/MongoDB, and clear HTTP cookies (works even if accessToken expired).
 */
router.post("/logout", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        let userId = null
        const authHeader = req.headers.authorization || ""
        const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null
        const accessToken = bearerToken || req.cookies?.accessToken
        const refreshToken = req.body?.refreshToken || req.cookies?.refreshToken

        const accessDecoded = verifyAccessToken(accessToken)
        if (accessDecoded) {
            userId = accessDecoded.userId || accessDecoded.id
        } else if (refreshToken) {
            const refreshDecoded = await verifyRefreshToken(refreshToken)
            if (refreshDecoded) {
                userId = refreshDecoded.userId || refreshDecoded.id
            }
        }

        const result = await authService.logoutUser({ userId, refreshToken, res })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, 400)
    }
})

/**
 * GET /api/auth/me
 * Get current authenticated user details (cached in Redis).
 */
router.get("/me", authenticate, attachUser, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        if (req.userId) {
            const freshUser = await User.findById(req.userId)
            if (freshUser) {
                req.user = freshUser.toAuthJSON()
                await redisClient.setEx(`user:${req.userId}`, 3600, JSON.stringify(req.user))
            }
        }
        return apiResponse.success(
            { user: req.user },
            "User retrieved successfully"
        )
    } catch (error) {
        return apiResponse.error(error.message, 400)
    }
})

/**
 * POST /api/auth/forgot-password
 * Request a password reset code.
 */
router.post("/forgot-password", sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const { email } = req.body
        if (!email) return apiResponse.error("Email is required", 400)

        const reqIp = req.ip || req.connection?.remoteAddress || "127.0.0.1"
        const result = await authService.forgotPassword({ email, reqIp })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

/**
 * POST /api/auth/reset-password/:token
 * POST /api/auth/reset-password
 * Reset password using token or 6-digit OTP code in request body.
 */
const handleResetPassword = async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const token = req.params.token || req.body?.token || req.body?.code || req.body?.otp
        const newPassword = req.body?.newPassword || req.body?.password
        const result = await authService.resetPassword({ token, newPassword })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
}

router.post("/reset-password/:token", sanitizeBody, handleResetPassword)
router.post("/reset-password", sanitizeBody, handleResetPassword)

/**
 * PUT /api/auth/change-password
 * Change password for authenticated users (requires current + new password).
 */
router.put("/change-password", authenticate, sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const { currentPassword, newPassword } = req.body
        const result = await authService.changePassword({
            userId: req.userId,
            currentPassword,
            newPassword,
        })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

/**
 * PUT /api/auth/me
 * PUT /api/auth/profile
 * Update profile details (name, gender, location, phone) for authenticated user.
 */
const handleUpdateProfile = async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const { name, gender, location, phone } = req.body
        const result = await authService.updateUserProfile({
            userId: req.userId,
            name,
            gender,
            location,
            phone,
        })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
}

router.put("/me", authenticate, sanitizeBody, handleUpdateProfile)
router.put("/profile", authenticate, sanitizeBody, handleUpdateProfile)

/**
 * PUT /api/auth/phone
 * Update phone number for authenticated user.
 */
router.put("/phone", authenticate, sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const { phone } = req.body
        if (!phone) return apiResponse.error("Phone number is required", 400)

        const result = await authService.updateUserPhone({
            userId: req.userId,
            phone,
        })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

router.post("/phone", authenticate, sanitizeBody, async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const { phone } = req.body
        if (!phone) return apiResponse.error("Phone number is required", 400)

        const result = await authService.updateUserPhone({
            userId: req.userId,
            phone,
        })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
})

/**
 * POST /api/auth/send-phone-otp
 * POST /api/auth/phone/send-otp
 * Send SMS OTP via Twilio Verify.
 */
const handleSendPhoneOtp = async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const phone = req.body?.phone || req.body?.mobile
        if (!phone) return apiResponse.error("Phone number is required", 400)

        const reqIp = req.ip || req.connection?.remoteAddress || "127.0.0.1"
        const result = await authService.sendPhoneOtp({ phone, reqIp })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
}

router.post("/send-phone-otp", sanitizeBody, handleSendPhoneOtp)
router.post("/phone/send-otp", sanitizeBody, handleSendPhoneOtp)
router.post("/send-otp", sanitizeBody, handleSendPhoneOtp)

/**
 * POST /api/auth/verify-phone-otp
 * POST /api/auth/phone/verify-otp
 * Verify SMS OTP via Twilio Verify and update phone verification status.
 */
const handleVerifyPhoneOtp = async (req, res) => {
    const apiResponse = new ApiResponse(res)
    try {
        const phone = req.body?.phone || req.body?.mobile
        const otp = req.body?.otp || req.body?.code
        if (!phone || !otp) {
            return apiResponse.error("Phone number and verification code are required", 400)
        }

        const result = await authService.verifyPhoneOtp({
            phone,
            otp,
            userId: req.userId || null,
        })
        return apiResponse.success(result, result.message, 200)
    } catch (error) {
        return apiResponse.error(error.message, error.statusCode || 400)
    }
}

router.post("/verify-phone-otp", attachUser, sanitizeBody, handleVerifyPhoneOtp)
router.post("/phone/verify-otp", attachUser, sanitizeBody, handleVerifyPhoneOtp)
router.post("/verify-phone", attachUser, sanitizeBody, handleVerifyPhoneOtp)

export default router
