import { Profile } from "../models/Profile.js"
import { User } from "../models/User.js"
import { PartnerPreference } from "../models/PartnerPreference.js"
import { Block } from "../models/Block.js"
import { Interest } from "../models/Interest.js"
import { PAGINATION_DEFAULTS } from "../constants/index.js"

const NO_PREF_VALUES = new Set(["", "any", "no preference", "open to all"])
const isOpenPreference = (val) => {
    if (val === undefined || val === null) return true
    return NO_PREF_VALUES.has(String(val).trim().toLowerCase())
}

const buildOppositeGenderQuery = (userGender, preferredGender) => {
    const cleanOwn = String(userGender || "").toLowerCase().trim()
    let targetGender = null
    if (cleanOwn === "male") {
        targetGender = "female"
    } else if (cleanOwn === "female") {
        targetGender = "male"
    } else if (preferredGender) {
        const cleanPref = String(preferredGender).toLowerCase().trim()
        if (cleanPref === "male" || cleanPref === "female") {
            targetGender = cleanPref
        }
    }

    if (targetGender) {
        return {
            $in: [
                targetGender,
                targetGender.toUpperCase(),
                targetGender.charAt(0).toUpperCase() + targetGender.slice(1),
                new RegExp(`^${targetGender}$`, "i"),
            ],
        }
    }
    if (cleanOwn) {
        return { $ne: cleanOwn }
    }
    return null
}

/**
 * Calculate age from date of birth
 * @param {Date} dateOfBirth
 * @returns {number|null}
 */
const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return null
    return Math.floor(
        (Date.now() - new Date(dateOfBirth).getTime()) /
        (1000 * 60 * 60 * 24 * 365.25)
    )
}

class MatchingService {
    /**
     * Find matches for a profile based on partner preferences
     * @param {string} profileId
     * @param {object} options - Pagination
     * @returns {Promise<object>}
     */
    async findMatches(profileId, options = {}) {
        const page = options.page || PAGINATION_DEFAULTS.PAGE
        const limit = Math.min(
            options.limit || PAGINATION_DEFAULTS.LIMIT,
            PAGINATION_DEFAULTS.MAX_LIMIT
        )

        const profile = await Profile.findById(profileId)
        if (!profile) throw new Error("Profile not found")

        // Run independent queries in parallel
        const [preferences, blocked, interests] = await Promise.all([
            PartnerPreference.findOne({ profileId }),
            Block.find({
                $or: [
                    { blockerProfileId: profileId },
                    { blockedProfileId: profileId },
                ],
            }),
            Interest.find({
                $or: [
                    { senderProfileId: profileId },
                    { receiverProfileId: profileId },
                ],
            }).select("senderProfileId receiverProfileId -_id"),
        ])
        const blockedIds = blocked.map((b) =>
            b.blockerProfileId.toString() === profileId
                ? b.blockedProfileId
                : b.blockerProfileId
        )

        const interestedIds = interests.map((i) =>
            i.senderProfileId.toString() === profileId
                ? i.receiverProfileId
                : i.senderProfileId
        )

        // Build match query
        const query = {
            _id: { $ne: profileId, $nin: [...blockedIds, ...interestedIds] },
        }

        // Gender filter - strictly enforce opposite gender matching: boy sees only girls, girl sees only boys
        let userGender = String(profile.gender || "").toLowerCase().trim()
        if (!userGender && profile.userId) {
            const user = await User.findById(profile.userId).select("gender")
            if (user?.gender) userGender = String(user.gender).toLowerCase().trim()
        }

        const genderFilter = buildOppositeGenderQuery(userGender, preferences?.gender)
        if (genderFilter) {
            query.gender = genderFilter
        }

        const andConditions = []

        // Apply preference filters
        if (preferences) {
            if (!isOpenPreference(preferences.motherTongue)) {
                query.motherTongue = new RegExp(`^${String(preferences.motherTongue).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
            }
            if (!isOpenPreference(preferences.religion)) {
                query.religion = new RegExp(`^${String(preferences.religion).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
            }
            if (!isOpenPreference(preferences.caste)) {
                query.caste = new RegExp(`^${String(preferences.caste).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
            }
            if (preferences.maritalStatus && preferences.maritalStatus.length > 0) {
                const normalizedStatuses = preferences.maritalStatus
                    .map((s) => String(s || "").trim())
                    .filter((s) => s && !isOpenPreference(s))
                if (normalizedStatuses.length > 0) {
                    query.maritalStatus = { $in: normalizedStatuses }
                }
            }
            if (preferences.locations && preferences.locations.length > 0) {
                const locRegexes = preferences.locations
                    .map((l) => (typeof l === "string" ? l.trim() : ""))
                    .filter(Boolean)
                    .map((l) => new RegExp(l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"))
                if (locRegexes.length > 0) {
                    andConditions.push({
                        $or: [
                            { "location.city": { $in: locRegexes } },
                            { "location.state": { $in: locRegexes } },
                        ],
                    })
                }
            } else if (preferences.location) {
                const locs = preferences.location.split(",").map((l) => l.trim()).filter(Boolean)
                if (locs.length > 0) {
                    const locRegexes = locs.map((l) => new RegExp(l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"))
                    andConditions.push({
                        $or: [
                            { "location.city": { $in: locRegexes } },
                            { "location.state": { $in: locRegexes } },
                        ],
                    })
                }
            }

            // Age filter
            if (preferences.ageMin || preferences.ageMax) {
                const now = new Date()
                const dobCond = {}
                if (preferences.ageMax) {
                    dobCond.$gte = new Date(
                        now.getFullYear() - preferences.ageMax - 1,
                        now.getMonth(),
                        now.getDate() + 1
                    )
                }
                if (preferences.ageMin) {
                    dobCond.$lte = new Date(
                        now.getFullYear() - preferences.ageMin,
                        now.getMonth(),
                        now.getDate()
                    )
                }
                if (Object.keys(dobCond).length > 0) {
                    andConditions.push({
                        $or: [
                            { dateOfBirth: { $exists: false } },
                            { dateOfBirth: null },
                            { dateOfBirth: dobCond },
                        ],
                    })
                }
            }

            // Height filter (keep profiles without heightCm filled rather than silently excluding them)
            if (preferences.heightMinCm || preferences.heightMaxCm) {
                const heightRange = {}
                if (preferences.heightMinCm) heightRange.$gte = preferences.heightMinCm
                if (preferences.heightMaxCm) heightRange.$lte = preferences.heightMaxCm
                andConditions.push({
                    $or: [
                        { heightCm: { $exists: false } },
                        { heightCm: null },
                        { heightCm: heightRange },
                    ],
                })
            }
        }

        if (andConditions.length > 0) {
            query.$and = andConditions
        }

        const skip = (page - 1) * limit
        const fetchLimit = Math.max(skip + limit * 3, 100)

        let [allCandidates, total] = await Promise.all([
            Profile.find(query)
                .sort({ createdAt: -1 })
                .limit(fetchLimit)
                .populate("userId", "name avatar")
                .lean(),
            Profile.countDocuments(query),
        ])

        // Fallback: If 0 candidates found, relax preference/interest constraints while strictly preserving opposite-gender and block guards
        if (allCandidates.length === 0) {
            const fallbackQuery = {
                _id: { $ne: profileId, $nin: blockedIds },
            }
            if (genderFilter) {
                fallbackQuery.gender = genderFilter
            }

            const [fallbackCandidates, fallbackTotal] = await Promise.all([
                Profile.find(fallbackQuery)
                    .sort({ createdAt: -1 })
                    .limit(fetchLimit)
                    .populate("userId", "name avatar")
                    .lean(),
                Profile.countDocuments(fallbackQuery),
            ])
            allCandidates = fallbackCandidates
            total = fallbackTotal
        }

        // Filter out invalid/orphan records and deduplicate candidates by unique user/profile ID
        const seenCandidateIds = new Set()
        const validCandidates = []
        for (const c of allCandidates) {
            if (!c) continue
            const cId = c._id?.toString()
            const uId = c.userId?._id?.toString() || c.userId?.toString() || cId
            if (!uId || seenCandidateIds.has(uId) || seenCandidateIds.has(cId)) continue
            seenCandidateIds.add(uId)
            seenCandidateIds.add(cId)
            validCandidates.push(c)
        }

        const candidatesWithScore = validCandidates.map((match) => ({
            ...match,
            name: match.name || match.userId?.name || "MeriJodi Member",
            age: calculateAge(match.dateOfBirth),
            isPhotoHidden: !!match.isPhotoHidden,
            photos: match.isPhotoHidden ? [] : match.photos,
            compatibilityScore: this._calculateCompatibility(
                profile,
                { ...match, age: calculateAge(match.dateOfBirth) },
                preferences
            ),
        }))

        // Sort by option or compatibility score (descending)
        if (options.sort === "recent" || options.sort === "newly_joined") {
            candidatesWithScore.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        } else if (options.sort === "age_asc") {
            candidatesWithScore.sort((a, b) => (a.age || 99) - (b.age || 99))
        } else if (options.sort === "age_desc") {
            candidatesWithScore.sort((a, b) => (b.age || 0) - (a.age || 0))
        } else {
            candidatesWithScore.sort((a, b) => b.compatibilityScore - a.compatibilityScore)
        }

        // Paginate after sorting
        const matches = candidatesWithScore.slice(skip, skip + limit)

        return {
            matches,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        }
    }

    /**
     * Calculate compatibility score between two profiles
     * @param {object} userProfile - Current user's profile
     * @param {object} matchProfile - Potential match's profile
     * @param {object} preferences - User's partner preferences
     * @returns {number} Score from 0-100
     */
    _calculateCompatibility(userProfile, matchProfile, preferences) {
        let score = 0
        let maxScore = 0

        // Religion match (20 points)
        maxScore += 20
        if (isOpenPreference(preferences?.religion)) {
            score += 20
        } else if (matchProfile.religion) {
            if (preferences.religion.toLowerCase() === matchProfile.religion.toLowerCase()) score += 20
        } else if (userProfile.religion && matchProfile.religion && userProfile.religion.toLowerCase() === matchProfile.religion.toLowerCase()) {
            score += 15
        } else {
            score += 10
        }

        // Caste match (15 points)
        maxScore += 15
        if (isOpenPreference(preferences?.caste)) {
            score += 15 // No preference means free matching without caste constraints or penalty
        } else if (matchProfile.caste) {
            if (preferences.caste.toLowerCase() === matchProfile.caste.toLowerCase()) score += 15
            else score += 5
        } else if (userProfile.caste && matchProfile.caste && userProfile.caste.toLowerCase() === matchProfile.caste.toLowerCase()) {
            score += 12
        } else {
            score += 7.5
        }

        // Location match (15 points)
        maxScore += 15
        const candidateCity = (matchProfile.location?.city || "").toLowerCase()
        const candidateState = (matchProfile.location?.state || "").toLowerCase()
        const prefLocations = [
            ...(preferences?.locations || []),
            ...(preferences?.location ? preferences.location.split(",") : []),
        ].map((l) => (typeof l === "string" ? l.trim().toLowerCase() : "")).filter(Boolean)

        if (prefLocations.length > 0) {
            const matchesLocation = prefLocations.some(
                (loc) => candidateCity.includes(loc) || loc.includes(candidateCity) || candidateState.includes(loc) || loc.includes(candidateState)
            )
            if (matchesLocation) {
                score += 15
            } else {
                score += 5
            }
        } else if (userProfile.location?.city && candidateCity && (userProfile.location.city.toLowerCase() === candidateCity || candidateCity.includes(userProfile.location.city.toLowerCase()))) {
            score += 12
        } else {
            score += 7.5
        }

        // Age preference (15 points)
        maxScore += 15
        if (preferences?.ageMin || preferences?.ageMax) {
            const matchAge = matchProfile.age
            if (matchAge) {
                const min = preferences.ageMin || 18
                const max = preferences.ageMax || 80
                if (matchAge >= min && matchAge <= max) score += 15
            }
        } else {
            score += 10
        }

        // Education match (10 points)
        maxScore += 10
        if (isOpenPreference(preferences?.education)) {
            score += 10
        } else if (matchProfile.education?.highestDegree) {
            if (preferences.education.toLowerCase() === matchProfile.education.highestDegree.toLowerCase()) {
                score += 10
            } else {
                score += 4
            }
        } else {
            score += 5
        }

        // Lifestyle / Diet match (10 points)
        maxScore += 10
        if (isOpenPreference(preferences?.diet)) {
            score += 10
        } else if (matchProfile.lifestyle?.diet) {
            if (preferences.diet.toLowerCase() === matchProfile.lifestyle.diet.toLowerCase()) {
                score += 10
            } else {
                score += 4
            }
        } else {
            score += 5
        }

        // Mother Tongue match (5 points)
        maxScore += 5
        if (isOpenPreference(preferences?.motherTongue)) {
            score += 5
        } else if (matchProfile.motherTongue) {
            if (preferences.motherTongue.toLowerCase() === matchProfile.motherTongue.toLowerCase()) {
                score += 5
            } else {
                score += 2
            }
        } else {
            score += 2.5
        }

        // Marital status match (10 points)
        maxScore += 10
        if (!preferences?.maritalStatus?.length || preferences.maritalStatus.some((s) => isOpenPreference(s))) {
            score += 10
        } else if (matchProfile.maritalStatus) {
            if (preferences.maritalStatus.includes(matchProfile.maritalStatus)) {
                score += 10
            }
        } else {
            score += 5
        }

        return Math.round((score / maxScore) * 100)
    }
}

export default new MatchingService()
