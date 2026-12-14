import mongoose from "mongoose"
import { Interest } from "../models/Interest.js"
import { Block } from "../models/Block.js"
import { Profile } from "../models/Profile.js"
import { User } from "../models/User.js"

const createHttpError = (message, statusCode) => {
    const err = new Error(message)
    err.statusCode = statusCode
    return err
}

class InterestService {
    /**
     * Send an interest
     * @param {string} senderProfileId
     * @param {string} receiverProfileId
     * @returns {Promise<object>} Created interest (or matched interest if mutual)
     */
    async send(senderProfileId, receiverProfileId) {
        if (String(senderProfileId) === String(receiverProfileId)) {
            throw createHttpError("Cannot send interest to yourself", 400)
        }

        // Verify sender & receiver profiles exist and enforce opposite-gender matchmaking
        const [senderProfile, receiverProfile] = await Promise.all([
            Profile.findById(senderProfileId).select("gender userId"),
            Profile.findById(receiverProfileId),
        ])
        if (!receiverProfile) {
            throw createHttpError("Recipient profile not found or no longer exists", 404)
        }

        let senderGender = String(senderProfile?.gender || "").toLowerCase().trim()
        if (!senderGender && senderProfile?.userId) {
            const sUser = await User.findById(senderProfile.userId).select("gender")
            if (sUser?.gender) senderGender = String(sUser.gender).toLowerCase().trim()
        }
        let receiverGender = String(receiverProfile?.gender || "").toLowerCase().trim()
        if (!receiverGender && receiverProfile?.userId) {
            const rUser = await User.findById(receiverProfile.userId).select("gender")
            if (rUser?.gender) receiverGender = String(rUser.gender).toLowerCase().trim()
        }

        if (
            (senderGender === "male" || senderGender === "female") &&
            (receiverGender === "male" || receiverGender === "female") &&
            senderGender === receiverGender
        ) {
            throw createHttpError("Interests can only be sent to compatible opposite-gender profiles", 400)
        }

        // Check if blocked
        const blocked = await Block.findOne({
            $or: [
                {
                    blockerProfileId: receiverProfileId,
                    blockedProfileId: senderProfileId,
                },
                {
                    blockerProfileId: senderProfileId,
                    blockedProfileId: receiverProfileId,
                },
            ],
        })
        if (blocked) {
            throw createHttpError("Cannot send interest to this user", 403)
        }

        // Check for existing active interest from sender (not withdrawn)
        const existing = await Interest.findOne({
            senderProfileId,
            receiverProfileId,
            status: { $ne: "withdrawn" },
        })
        if (existing) {
            throw createHttpError("Interest already sent", 409)
        }

        // Delete any withdrawn interest to free up the unique index
        await Interest.deleteOne({
            senderProfileId,
            receiverProfileId,
            status: "withdrawn",
        })

        // Check for mutual interest (receiver already sent to sender)
        const reverseInterest = await Interest.findOne({
            senderProfileId: receiverProfileId,
            receiverProfileId: senderProfileId,
            status: "pending",
        })

        if (reverseInterest) {
            // Auto-accept both interests (mutual match)
            reverseInterest.status = "accepted"
            reverseInterest.respondedAt = new Date()
            await reverseInterest.save()

            const newInterest = await Interest.create({
                senderProfileId,
                receiverProfileId,
                status: "accepted",
                respondedAt: new Date(),
            })

            return { interest: newInterest, isMutual: true }
        }

        const interest = await Interest.create({ senderProfileId, receiverProfileId })
        return { interest, isMutual: false }
    }

    /**
     * Respond to an interest (accept/decline)
     * @param {string} interestId
     * @param {string} profileId - Receiver's profile ID
     * @param {string} status - 'accepted' or 'declined'
     * @returns {Promise<object>} Updated interest
     */
    async respond(interestId, profileId, status) {
        const profileObjId = mongoose.Types.ObjectId.isValid(profileId)
            ? new mongoose.Types.ObjectId(profileId)
            : profileId

        const interest = await Interest.findOne({
            _id: interestId,
            $or: [
                { receiverProfileId: profileId },
                { receiverProfileId: profileObjId },
            ],
            status: "pending",
        })

        if (!interest) {
            // Check if already responded with this status by the same authorized receiver (idempotent success)
            const existing = await Interest.findOne({
                _id: interestId,
                $or: [
                    { receiverProfileId: profileId },
                    { receiverProfileId: profileObjId },
                ],
            })
            if (existing && existing.status === status) {
                return existing
            }
            const anyRecord = existing ? existing : await Interest.findById(interestId).select("receiverProfileId")
            if (anyRecord && String(anyRecord.receiverProfileId) !== String(profileId)) {
                throw createHttpError("You are not authorized to respond to this interest", 403)
            }
            throw createHttpError("Interest not found or already responded", 404)
        }

        interest.status = status
        interest.respondedAt = new Date()
        await interest.save()
        return interest
    }

    /**
     * Withdraw a sent interest
     * @param {string} interestId
     * @param {string} profileId - Sender's profile ID
     * @returns {Promise<object>} Updated interest
     */
    async withdraw(interestId, profileId) {
        const interest = await Interest.findOne({
            _id: interestId,
            senderProfileId: profileId,
            status: "pending",
        })

        if (!interest) {
            throw createHttpError("Interest not found or already processed", 404)
        }

        interest.status = "withdrawn"
        await interest.save()
        return interest
    }

    /**
     * Get sent interests, excluding deleted/non-existent profiles
     * @param {string} profileId
     * @returns {Promise<Array>} Sent interests
     */
    async getSent(profileId) {
        const interests = await Interest.find({ senderProfileId: profileId })
            .sort({ createdAt: -1 })
            .populate({
                path: "receiverProfileId",
                select: "name gender location photos dateOfBirth religion caste career education aboutMe maritalStatus isPhotoHidden",
                populate: { path: "userId", select: "name avatar" },
            })
            .lean()

        return interests
            .filter((item) => item.receiverProfileId && (item.receiverProfileId.userId || item.receiverProfileId.name))
            .map((item) => {
                item.receiverProfileId.name =
                    item.receiverProfileId.name ||
                    item.receiverProfileId.userId?.name ||
                    "MeriJodi Member"
                if (item.receiverProfileId.isPhotoHidden) {
                    item.receiverProfileId.photos = []
                }
                return item
            })
    }

    /**
     * Get received interests, excluding deleted/non-existent profiles
     * @param {string} profileId
     * @returns {Promise<Array>} Received interests
     */
    async getReceived(profileId) {
        const interests = await Interest.find({ receiverProfileId: profileId })
            .sort({ createdAt: -1 })
            .populate({
                path: "senderProfileId",
                select: "name gender location photos dateOfBirth religion caste career education aboutMe maritalStatus isPhotoHidden",
                populate: { path: "userId", select: "name avatar" },
            })
            .lean()

        return interests
            .filter((item) => item.senderProfileId && (item.senderProfileId.userId || item.senderProfileId.name))
            .map((item) => {
                item.senderProfileId.name =
                    item.senderProfileId.name ||
                    item.senderProfileId.userId?.name ||
                    "MeriJodi Member"
                if (item.senderProfileId.isPhotoHidden) {
                    item.senderProfileId.photos = []
                }
                return item
            })
    }

    /**
     * Check if interest exists between two profiles
     * @param {string} senderProfileId
     * @param {string} receiverProfileId
     * @returns {Promise<object|null>}
     */
    async findBetween(senderProfileId, receiverProfileId) {
        return Interest.findOne({ senderProfileId, receiverProfileId })
    }
}

export default new InterestService()
