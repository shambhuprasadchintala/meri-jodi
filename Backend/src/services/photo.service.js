import { Profile } from "../models/Profile.js"
import { User } from "../models/User.js"
import { config } from "../config/config.js"
import { uploadStreamFromBuffer, deleteFromCloudinary } from "../config/cloudinary.js"
import profileService from "./profile.service.js"

class PhotoService {
    /**
     * Upload a photo to Cloudinary and add to profile
     * @param {string} userId
     * @param {object} file - Multer file object
     * @param {object} options - { isPrimary, isVisibleToAll }
     * @returns {Promise<object>} Updated profile
     */
    async upload(userId, file, options = {}) {
        let profile = await Profile.findOne({ userId })
        if (!profile) {
            const user = await User.findById(userId)
            profile = await Profile.create({
                userId,
                name: user?.name,
                ...(user?.gender ? { gender: user.gender } : {}),
                photos: [],
            })
        }

        // Limit to 6 photos before uploading to Cloudinary
        if (profile.photos && profile.photos.length >= 6) {
            const err = new Error("Maximum 6 photos allowed")
            err.statusCode = 400
            throw err
        }

        let uploadedUrl = file.secure_url || file.path
        let uploadedPublicId = file.filename || file.public_id

        if (file.buffer !== undefined) {
            if (!Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
                const err = new Error("Uploaded image file is empty")
                err.statusCode = 400
                throw err
            }
            if (
                !config.cloudinary.cloudName ||
                !config.cloudinary.apiKey ||
                !config.cloudinary.apiSecret
            ) {
                const err = new Error("Photo upload storage is not configured on the server.")
                err.statusCode = 503
                err.expose = true
                throw err
            }

            try {
                const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
                const uploaded = await uploadStreamFromBuffer(file.buffer, {
                    folder: "merijodi/profile-photos",
                    transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto:best" }],
                    public_id: `profile-${uniqueSuffix}`,
                })
                uploadedUrl = uploaded.url
                uploadedPublicId = uploaded.publicId
            } catch (uploadErr) {
                console.error("Cloudinary stream upload failed:", uploadErr)
                const err = new Error("Failed to upload image to media storage. Please try again.")
                err.statusCode = 502
                err.expose = true
                throw err
            }
        }

        if (!uploadedUrl) {
            const err = new Error("No valid image data received for upload.")
            err.statusCode = 400
            throw err
        }

        // If first photo, make it primary
        const isPrimary =
            !profile.photos || profile.photos.length === 0 ? true : options.isPrimary || false

        if (!profile.photos) profile.photos = []

        // If setting as primary, unset other primary photos
        if (isPrimary) {
            profile.photos.forEach((p) => (p.isPrimary = false))
        }

        const photo = {
            url: uploadedUrl,
            publicId: uploadedPublicId,
            isPrimary,
            isVisibleToAll: options.isVisibleToAll !== false,
            uploadedAt: new Date(),
        }

        profile.photos.push(photo)
        profile.profileCompletionPct = profileService._calculateCompletion(profile)
        await profile.save()

        if (isPrimary) {
            await User.findByIdAndUpdate(userId, { avatar: photo.url })
        }

        return profile
    }

    /**
     * Delete a photo from profile
     * @param {string} userId
     * @param {string} photoId
     * @returns {Promise<object>} Updated profile
     */
    async delete(userId, photoId) {
        const profile = await Profile.findOne({ userId })
        if (!profile) {
            const err = new Error("Profile not found")
            err.statusCode = 404
            throw err
        }

        const photoIndex = profile.photos.findIndex(
            (p) => p._id.toString() === photoId
        )
        if (photoIndex === -1) {
            const err = new Error("Photo not found")
            err.statusCode = 404
            throw err
        }

        const photo = profile.photos[photoIndex]

        // Delete from Cloudinary
        if (photo.publicId) {
            await deleteFromCloudinary(photo.publicId).catch((err) =>
                console.error("Cloudinary deletion failed:", err.message)
            )
        }

        profile.photos.splice(photoIndex, 1)

        // If deleted photo was primary, set first remaining as primary
        if (photo.isPrimary && profile.photos.length > 0) {
            profile.photos[0].isPrimary = true
            await User.findByIdAndUpdate(userId, { avatar: profile.photos[0].url })
        } else if (profile.photos.length === 0) {
            await User.findByIdAndUpdate(userId, { avatar: null })
        }

        profile.profileCompletionPct = profileService._calculateCompletion(profile)
        await profile.save()
        return profile
    }

    /**
     * Set a photo as primary
     * @param {string} userId
     * @param {string} photoId
     * @returns {Promise<object>} Updated profile
     */
    async setPrimary(userId, photoId) {
        const profile = await Profile.findOne({ userId })
        if (!profile) {
            const err = new Error("Profile not found")
            err.statusCode = 404
            throw err
        }

        const photo = profile.photos.id(photoId)
        if (!photo) {
            const err = new Error("Photo not found")
            err.statusCode = 404
            throw err
        }

        profile.photos.forEach((p) => (p.isPrimary = false))
        photo.isPrimary = true

        await profile.save()
        await User.findByIdAndUpdate(userId, { avatar: photo.url })
        return profile
    }
}

export default new PhotoService()
