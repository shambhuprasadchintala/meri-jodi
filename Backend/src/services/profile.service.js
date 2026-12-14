import mongoose from "mongoose"
import { Profile } from "../models/Profile.js"
import { User } from "../models/User.js"
import { Block } from "../models/Block.js"
import { ProfileView } from "../models/ProfileView.js"
import { redisClient } from "../config/redis.js"
import notificationService from "./notification.service.js"
import { PAGINATION_DEFAULTS, NOTIFICATION_TYPE } from "../constants/index.js"

const PROFILE_CREATE_FIELDS = [
    "name",
    "dateOfBirth",
    "timeOfBirth",
    "placeOfBirth",
    "motherTongue",
    "gender",
    "aboutMe",
    "heightCm",
    "religion",
    "caste",
    "subCaste",
    "gotham",
    "rashi",
    "nakshtra",
    "manglik",
    "complexion",
    "maritalStatus",
    "location",
    "education",
    "career",
    "family",
    "lifestyle",
    "hobbiesAndInterests",
    "isPhotoHidden",
    "createdBy",
    "agreedToTerms",
    "agreedToPrivacyPolicy",
    "termsAgreedAt",
]

const PROFILE_UPDATE_FIELDS = [
    "name",
    "dateOfBirth",
    "timeOfBirth",
    "placeOfBirth",
    "motherTongue",
    "gender",
    "aboutMe",
    "heightCm",
    "religion",
    "caste",
    "subCaste",
    "gotham",
    "rashi",
    "nakshtra",
    "manglik",
    "complexion",
    "maritalStatus",
    "location",
    "education",
    "career",
    "family",
    "lifestyle",
    "hobbiesAndInterests",
    "isPhotoHidden",
    "createdBy",
    "agreedToTerms",
    "agreedToPrivacyPolicy",
    "termsAgreedAt",
]

class ProfileService {
    /**
     * Create a new profile
     * @param {string} userId - User ID
     * @param {object} data - Profile data
     * @returns {Promise<object>} Created profile
     */
    /**
     * Helper to normalize flattened and nested profile fields
     */
    _normalizeProfilePayload(data = {}) {
        const normalized = { ...data }
        if (normalized.gotra && !normalized.gotham) normalized.gotham = normalized.gotra
        if (normalized.nakshatra && !normalized.nakshtra) normalized.nakshtra = normalized.nakshatra
        if (normalized.birthPlace && !normalized.placeOfBirth) normalized.placeOfBirth = normalized.birthPlace
        if (normalized.birthTiming && !normalized.timeOfBirth) normalized.timeOfBirth = normalized.birthTiming
        if (normalized.birthTime && !normalized.timeOfBirth) normalized.timeOfBirth = normalized.birthTime
        if (normalized.time_of_birth && !normalized.timeOfBirth) normalized.timeOfBirth = normalized.time_of_birth
        if (normalized.about !== undefined && normalized.aboutMe === undefined) normalized.aboutMe = normalized.about
        if (normalized.hobbies !== undefined && normalized.hobbiesAndInterests === undefined) normalized.hobbiesAndInterests = normalized.hobbies

        // Normalize flattened subdocuments
        if (typeof normalized.education === "string") {
            normalized.education = { highestDegree: normalized.education }
        } else if (normalized.highestEducation) {
            normalized.education = {
                ...(typeof normalized.education === "object" ? normalized.education : {}),
                highestDegree: normalized.highestEducation,
            }
        }

        if (normalized.occupation || normalized.companyName || normalized.company || normalized.annualIncome || normalized.workLocation || normalized.income) {
            normalized.career = {
                ...(typeof normalized.career === "object" ? normalized.career : {}),
                ...(normalized.occupation ? { occupation: normalized.occupation } : {}),
                ...(normalized.companyName || normalized.company ? { companyName: normalized.companyName || normalized.company } : {}),
                ...(normalized.annualIncome || normalized.income ? { annualIncome: normalized.annualIncome || normalized.income } : {}),
                ...(normalized.workLocation ? { workLocation: normalized.workLocation } : {}),
            }
        }

        if (normalized.city || normalized.state || normalized.country || normalized.pincode) {
            normalized.location = {
                ...(typeof normalized.location === "object" ? normalized.location : {}),
                ...(normalized.city ? { city: normalized.city } : {}),
                ...(normalized.state ? { state: normalized.state } : {}),
                ...(normalized.country ? { country: normalized.country } : {}),
                ...(normalized.pincode ? { pincode: normalized.pincode } : {}),
            }
        }

        if (normalized.diet !== undefined || normalized.smoking !== undefined || normalized.drinking !== undefined || normalized.habits !== undefined || normalized.fitness !== undefined) {
            normalized.lifestyle = {
                ...(typeof normalized.lifestyle === "object" ? normalized.lifestyle : {}),
                ...(normalized.diet !== undefined ? { diet: normalized.diet } : {}),
                ...(normalized.smoking !== undefined ? { smoking: normalized.smoking === true || normalized.smoking === "true" } : {}),
                ...(normalized.drinking !== undefined ? { drinking: normalized.drinking === true || normalized.drinking === "true" } : {}),
                ...(normalized.habits !== undefined ? { habits: normalized.habits } : {}),
                ...(normalized.fitness !== undefined ? { fitness: normalized.fitness } : {}),
            }
        }

        if (normalized.fatherOccupation || normalized.motherOccupation || normalized.familyType || normalized.familyValues || normalized.familyAffluence || normalized.familyLocation) {
            normalized.family = {
                ...(typeof normalized.family === "object" ? normalized.family : {}),
                ...(normalized.fatherOccupation?.trim() ? { fatherOccupation: normalized.fatherOccupation.trim() } : {}),
                ...(normalized.motherOccupation?.trim() ? { motherOccupation: normalized.motherOccupation.trim() } : {}),
                ...(normalized.familyLocation?.trim() ? { familyLocation: normalized.familyLocation.trim() } : {}),
                ...(normalized.familyType ? { familyType: String(normalized.familyType).trim().toLowerCase() } : {}),
                ...(normalized.familyValues ? { familyValues: String(normalized.familyValues).trim().toLowerCase() } : {}),
                ...(normalized.familyAffluence ? { familyAffluence: String(normalized.familyAffluence).trim().toLowerCase() } : {}),
            }
        }

        if (normalized.isPhotoHidden !== undefined) {
            normalized.isPhotoHidden = normalized.isPhotoHidden === true || normalized.isPhotoHidden === "true"
        }

        return normalized
    }

    /**
     * Create a new profile
     * @param {string} userId - User ID
     * @param {object} data - Profile data
     * @returns {Promise<object>} Created profile
     */
    async create(userId, data) {
        const existing = await Profile.findOne({ userId })
        if (existing) {
            return this.update(userId, data)
        }

        const normalized = this._normalizeProfilePayload(data)

        const sanitized = {}
        for (const field of PROFILE_CREATE_FIELDS) {
            if (normalized[field] !== undefined) {
                sanitized[field] = normalized[field]
            }
        }

        if (sanitized.agreedToTerms === true) {
            sanitized.agreedToPrivacyPolicy = true
            sanitized.termsAgreedAt = sanitized.termsAgreedAt || new Date()
        }

        const userUpdates = {}
        if (sanitized.name) {
            userUpdates.name = sanitized.name.trim()
        } else {
            const user = await User.findById(userId)
            if (user && user.name) sanitized.name = user.name
        }

        if (normalized.phone || data.phone) {
            const rawPhone = String(normalized.phone || data.phone).trim()
            const digits = rawPhone.replace(/\D/g, "")
            const formattedPhone = rawPhone.startsWith("+")
                ? rawPhone
                : digits.length === 10
                ? `+91${digits}`
                : rawPhone
            if (digits.length >= 10) {
                const phoneInUse = await User.findOne({ phone: formattedPhone, _id: { $ne: userId } })
                if (!phoneInUse) {
                    userUpdates.phone = formattedPhone
                }
            }
        }

        if (Object.keys(userUpdates).length > 0) {
            const updatedUser = await User.findByIdAndUpdate(
                userId,
                userUpdates,
                { new: true }
            )
            if (updatedUser) {
                await redisClient.setEx(`user:${userId}`, 3600, JSON.stringify(updatedUser.toAuthJSON()))
            }
        }

        const profile = new Profile({ userId, ...sanitized })
        profile.profileCompletionPct = this._calculateCompletion(profile)
        await profile.save()
        return profile
    }

    /**
     * Get profile by user ID
     * @param {string} userId - User ID
     * @returns {Promise<object|null>} Profile or null
     */
    async getByUserId(userId) {
        const profile = await Profile.findOne({ userId }).populate("userId", "name email phone avatar")
        if (profile) {
            const completion = this._calculateCompletion(profile)
            if (profile.profileCompletionPct !== completion) {
                profile.profileCompletionPct = completion
                await Profile.updateOne({ _id: profile._id }, { $set: { profileCompletionPct: completion } })
            }
        }
        return profile
    }

    /**
     * Get profile by ID
     * @param {string} id - Profile ID
     * @returns {Promise<object|null>} Profile or null
     */
    async getById(id) {
        const profile = await Profile.findById(id).populate("userId", "name email phone avatar")
        if (profile) {
            const completion = this._calculateCompletion(profile)
            if (profile.profileCompletionPct !== completion) {
                profile.profileCompletionPct = completion
                await Profile.updateOne({ _id: profile._id }, { $set: { profileCompletionPct: completion } })
            }
        }
        return profile
    }

    /**
     * Update profile (whitelisted fields only)
     * @param {string} userId - User ID
     * @param {object} data - Update data
     * @returns {Promise<object>} Updated profile
     */
    async update(userId, data) {
        const normalized = this._normalizeProfilePayload(data)

        const sanitized = {}
        for (const field of PROFILE_UPDATE_FIELDS) {
            if (normalized[field] !== undefined) {
                sanitized[field] = normalized[field]
            }
        }

        const userUpdates = {}
        if (sanitized.name) {
            userUpdates.name = sanitized.name.trim()
        }
        if (sanitized.gender && ["male", "female", "other"].includes(String(sanitized.gender).toLowerCase())) {
            userUpdates.gender = String(sanitized.gender).toLowerCase()
        }
        if (sanitized.location && typeof sanitized.location === "object" && sanitized.location.city !== undefined) {
            const cityVal = String(sanitized.location.city || "").trim()
            if (cityVal) userUpdates.location = cityVal
        }
        if (normalized.phone || data.phone) {
            const rawPhone = String(normalized.phone || data.phone).trim()
            const digits = rawPhone.replace(/\D/g, "")
            const formattedPhone = rawPhone.startsWith("+")
                ? rawPhone
                : digits.length === 10
                ? `+91${digits}`
                : rawPhone
            if (digits.length >= 10) {
                const phoneInUse = await User.findOne({ phone: formattedPhone, _id: { $ne: userId } })
                if (!phoneInUse) {
                    userUpdates.phone = formattedPhone
                }
            }
        }

        if (Object.keys(userUpdates).length > 0) {
            const updatedUser = await User.findByIdAndUpdate(
                userId,
                userUpdates,
                { new: true }
            )
            if (updatedUser) {
                await redisClient.setEx(`user:${userId}`, 3600, JSON.stringify(updatedUser.toAuthJSON()))
            }
        }

        // Build atomic $set and $unset objects for nested fields to preserve untouched subfields while allowing intentional clearing
        const ENUM_UNSET_KEYS = new Set([
            "family.familyAffluence",
            "family.familyType",
            "family.familyValues",
            "maritalStatus",
            "gender",
            "createdBy",
        ])
        const NUMERIC_OR_DATE_UNSET_KEYS = new Set([
            "education.graduationYear",
            "heightCm",
            "dateOfBirth",
            "family.numBrothers",
            "family.numSisters",
            "termsAgreedAt",
        ])
        const updateSet = {}
        const updateUnset = {}

        for (const [key, val] of Object.entries(sanitized)) {
            if (val === undefined) continue
            if (val === null) {
                if (NUMERIC_OR_DATE_UNSET_KEYS.has(key) || ENUM_UNSET_KEYS.has(key)) {
                    updateUnset[key] = ""
                } else {
                    updateSet[key] = ""
                }
                continue
            }

            if (["location", "education", "career", "family", "lifestyle"].includes(key) && val && typeof val === "object" && !Array.isArray(val)) {
                for (let [subKey, subVal] of Object.entries(val)) {
                    if (subVal === undefined) continue
                    const dotKey = `${key}.${subKey}`
                    if (subVal === null) {
                        if (ENUM_UNSET_KEYS.has(dotKey) || NUMERIC_OR_DATE_UNSET_KEYS.has(dotKey)) {
                            updateUnset[dotKey] = ""
                        } else {
                            updateSet[dotKey] = ""
                        }
                        continue
                    }

                    if (typeof subVal === "string") {
                        subVal = subVal.trim()
                        if (subVal === "") {
                            if (ENUM_UNSET_KEYS.has(dotKey) || NUMERIC_OR_DATE_UNSET_KEYS.has(dotKey)) {
                                updateUnset[dotKey] = ""
                            } else {
                                updateSet[dotKey] = ""
                            }
                            continue
                        }
                    }

                    // Normalize nested enum & numeric fields
                    if (key === "family") {
                        if (subKey === "familyAffluence") {
                            if (subVal === "middle_class") subVal = "middle"
                            else if (subVal === "upper_middle_class") subVal = "upper_middle"
                            else if (subVal === "rich_affluent") subVal = "affluent"
                            else if (subVal === "lower_middle_class") subVal = "lower_middle"
                        }
                        if (subKey === "familyType" && subVal === "other") {
                            subVal = "extended"
                        }
                        if (subKey === "numBrothers" || subKey === "numSisters") {
                            subVal = Number(subVal) || 0
                        }
                    } else if (key === "education" && subKey === "graduationYear") {
                        subVal = Number(subVal)
                        if (isNaN(subVal)) continue
                    } else if (key === "location" && subKey === "willingToRelocate") {
                        subVal = subVal === true || subVal === "true"
                    } else if (key === "lifestyle" && (subKey === "smoking" || subKey === "drinking")) {
                        subVal = subVal === true || subVal === "true"
                    }

                    updateSet[dotKey] = subVal
                }
            } else {
                let topVal = val
                if (typeof topVal === "string") {
                    topVal = topVal.trim()
                    if (topVal === "") {
                        if (ENUM_UNSET_KEYS.has(key) || NUMERIC_OR_DATE_UNSET_KEYS.has(key)) {
                            updateUnset[key] = ""
                        } else {
                            updateSet[key] = ""
                        }
                        continue
                    }
                    if (key === "maritalStatus") {
                        const normalizedMs = topVal.toLowerCase().replace(/[\s-]+/g, "_")
                        topVal = normalizedMs === "never" ? "never_married" : normalizedMs
                    }
                    if (key === "gender") {
                        topVal = topVal.toLowerCase()
                    }
                }
                if (topVal !== undefined) {
                    updateSet[key] = topVal
                }
            }
        }

        const updatePayload = {}
        if (Object.keys(updateSet).length > 0) updatePayload.$set = updateSet
        if (Object.keys(updateUnset).length > 0) updatePayload.$unset = updateUnset

        const profile = Object.keys(updatePayload).length > 0
            ? await Profile.findOneAndUpdate(
                  { userId },
                  updatePayload,
                  { returnDocument: "after", runValidators: false }
              ).populate("userId", "name email phone avatar")
            : await Profile.findOne({ userId }).populate("userId", "name email phone avatar")

        if (profile) {
            const completion = this._calculateCompletion(profile)
            if (profile.profileCompletionPct !== completion) {
                profile.profileCompletionPct = completion
                await Profile.updateOne({ _id: profile._id }, { $set: { profileCompletionPct: completion } })
            }
        }
        return profile
    }

    /**
     * Search profiles with filters
     * @param {object} filters - Search filters
     * @param {object} options - Pagination options
     * @returns {Promise<object>} Search results with pagination
     */
    async search(filters = {}, options = {}) {
        // Cross-validation: minAge <= maxAge
        if (filters.minAge && filters.maxAge && Number(filters.minAge) > Number(filters.maxAge)) {
            const err = new Error("Minimum age must be less than or equal to maximum age")
            err.statusCode = 400
            throw err
        }

        const page = options.page || PAGINATION_DEFAULTS.PAGE
        const limit = Math.min(
            options.limit || PAGINATION_DEFAULTS.LIMIT,
            PAGINATION_DEFAULTS.MAX_LIMIT
        )
        const skip = (page - 1) * limit

        const query = {}

        if (filters.religion) query.religion = filters.religion
        if (filters.caste) query.caste = filters.caste
        if (filters.gender) query.gender = filters.gender
        if (filters.maritalStatus) query.maritalStatus = filters.maritalStatus
        if (filters.city) query["location.city"] = filters.city
        if (filters.state) query["location.state"] = filters.state

        // Age filter
        if (filters.minAge || filters.maxAge) {
            const now = new Date()
            if (filters.maxAge) {
                query.dateOfBirth = {
                    ...query.dateOfBirth,
                    $gte: new Date(
                        now.getFullYear() - filters.maxAge,
                        now.getMonth(),
                        now.getDate()
                    ),
                }
            }
            if (filters.minAge) {
                query.dateOfBirth = {
                    ...query.dateOfBirth,
                    $lte: new Date(
                        now.getFullYear() - filters.minAge,
                        now.getMonth(),
                        now.getDate()
                    ),
                }
            }
        }

        // Exclude user's own profile, blocked profiles, and strictly enforce opposite-gender matching
        if (options.excludeUserId) {
            query.userId = { $ne: options.excludeUserId }
            const [callerProfile, callerUser] = await Promise.all([
                Profile.findOne({ userId: options.excludeUserId }).select("_id gender"),
                User.findById(options.excludeUserId).select("gender"),
            ])
            const callerGender = String(callerProfile?.gender || callerUser?.gender || "")
                .toLowerCase()
                .trim()

            if (callerGender === "male") {
                query.gender = { $regex: /^female$/i }
            } else if (callerGender === "female") {
                query.gender = { $regex: /^male$/i }
            }

            if (callerProfile?._id) {
                const blocked = await Block.find({
                    $or: [
                        { blockerProfileId: callerProfile._id },
                        { blockedProfileId: callerProfile._id },
                    ],
                })
                const blockedIds = blocked.map((b) =>
                    String(b.blockerProfileId) === String(callerProfile._id)
                        ? b.blockedProfileId
                        : b.blockerProfileId
                )
                if (blockedIds.length > 0) {
                    query._id = { $nin: blockedIds }
                }
            }
        }

        const [profiles, total] = await Promise.all([
            Profile.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("userId", "name avatar")
                .lean(),
            Profile.countDocuments(query),
        ])

        return {
            profiles: profiles.map((p) => ({
                ...p,
                name: p.name || p.userId?.name || "MeriJodi Member",
                isPhotoHidden: Boolean(p.isPhotoHidden),
                photos: p.isPhotoHidden ? [] : p.photos,
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        }
    }

    /**
     * Get primary photo for a profile
     * @param {object} profile - Profile document
     * @returns {object|null} Primary photo or first photo
     */
    getPrimaryPhoto(profile) {
        if (!profile.photos || profile.photos.length === 0) return null
        return (
            profile.photos.find((p) => p.isPrimary) || profile.photos[0]
        )
    }

    /**
     * Get User ID from a Profile document
     * @param {string|object} profileId - Profile ID or profile document
     * @returns {Promise<string|null>} User ID or null
     */
    async getUserIdFromProfile(profileOrId) {
        if (!profileOrId) return null
        let profile = profileOrId
        if (typeof profileOrId === "string" || profileOrId instanceof mongoose.Types.ObjectId) {
            profile = await Profile.findById(profileOrId)
        }
        if (!profile || !profile.userId) return null
        const uId = typeof profile.userId === "object" && profile.userId._id ? profile.userId._id : profile.userId
        return uId.toString()
    }

    /**
     * Calculate profile completion percentage
     * @param {object} profile - Profile document
     * @returns {number} Completion percentage
     */
    _calculateCompletion(profile) {
        if (!profile) return 0

        const hasFamily = Boolean(
            profile.family?.fatherOccupation ||
                profile.family?.motherOccupation ||
                profile.family?.familyType ||
                profile.family?.familyValues ||
                profile.family?.familyLocation
        )
        const hasHobbies =
            Array.isArray(profile.hobbiesAndInterests) && profile.hobbiesAndInterests.length > 0

        const checks = [
            { check: Boolean(profile.name || (typeof profile.userId === "object" && profile.userId?.name)), weight: 6 },
            { check: Boolean(profile.dateOfBirth), weight: 6 },
            { check: Boolean(profile.gender), weight: 6 },
            { check: Boolean(profile.location?.city), weight: 7 },
            { check: Boolean(profile.heightCm), weight: 5 },
            { check: Boolean(profile.religion), weight: 7 },
            { check: Boolean(profile.motherTongue), weight: 7 },
            { check: Boolean(profile.maritalStatus), weight: 6 },
            { check: Boolean(profile.education?.highestDegree), weight: 8 },
            { check: Boolean(profile.career?.occupation), weight: 8 },
            { check: Boolean(profile.career?.annualIncome), weight: 6 },
            { check: hasFamily, weight: 7 },
            { check: hasHobbies, weight: 5 },
            { check: Boolean(profile.aboutMe && profile.aboutMe.trim().length >= 20), weight: 8 },
            { check: Boolean(profile.photos && profile.photos.length > 0), weight: 8 },
        ]

        let score = 0
        for (const item of checks) {
            if (item.check) score += item.weight
        }

        return Math.min(100, Math.max(0, score))
    }

    async recordView(viewerUserId, targetProfileId) {
        try {
            if (!viewerUserId || !targetProfileId) return null
            const viewerProfile = await Profile.findOne({ userId: viewerUserId })
            if (!viewerProfile) return null

            // Do not record self views
            if (viewerProfile._id.toString() === targetProfileId.toString()) {
                return null
            }

            const targetProfile = await Profile.findById(targetProfileId)
            if (!targetProfile) return null

            const existing = await ProfileView.findOne({
                viewerProfileId: viewerProfile._id,
                viewedProfileId: targetProfileId,
            })

            const updatedView = await ProfileView.findOneAndUpdate(
                {
                    viewerProfileId: viewerProfile._id,
                    viewedProfileId: targetProfileId,
                },
                { lastViewedAt: new Date() },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            )

            // Notify target profile if not notified within the last 6 hours
            if (targetProfile.userId) {
                const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000)
                if (!existing || !existing.lastViewedAt || existing.lastViewedAt < sixHoursAgo) {
                    await notificationService.create(
                        targetProfile.userId,
                        NOTIFICATION_TYPE.PROFILE_VIEW,
                        `${viewerProfile.name || "A verified member"} viewed your profile.`,
                        viewerProfile._id
                    ).catch(() => {})
                }
            }

            return updatedView
        } catch (err) {
            console.error("Failed to record profile view:", err.message)
            return null
        }
    }

    async getWhoViewedMe(userId, limit = 10) {
        const myProfile = await Profile.findOne({ userId })
        if (!myProfile) return []

        const views = await ProfileView.find({ viewedProfileId: myProfile._id })
            .sort({ lastViewedAt: -1 })
            .limit(limit)
            .populate({
                path: "viewerProfileId",
                select: "name dateOfBirth location career religion caste photos isPhotoHidden isVerified profileCompletionPct gender",
                populate: { path: "userId", select: "name" },
            })
            .lean()

        return views
            .filter((v) => v.viewerProfileId)
            .map((v) => ({
                _id: v._id,
                viewedAt: v.lastViewedAt || v.updatedAt || v.createdAt,
                profile: {
                    ...v.viewerProfileId,
                    isPhotoHidden: Boolean(v.viewerProfileId.isPhotoHidden),
                    photos: v.viewerProfileId.isPhotoHidden ? [] : v.viewerProfileId.photos,
                },
            }))
    }
}

export default new ProfileService()
