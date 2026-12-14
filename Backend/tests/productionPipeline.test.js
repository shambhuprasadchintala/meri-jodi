import test from "node:test"
import assert from "node:assert/strict"
import mongoose from "mongoose"
import request from "supertest"

process.env.NODE_ENV = "production"
process.env.DB_URI = process.env.DB_URI || "mongodb://localhost:27017/merijodi_test"
process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_123456"
process.env.REFRESH_SECRET = process.env.REFRESH_SECRET || "test_refresh_secret_123456"
process.env.CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "test_cloud"
process.env.CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || "test_key"
process.env.CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || "test_secret"

const { default: app } = await import("../src/app.js")
const { config } = await import("../src/config/config.js")
const { generateToken } = await import("../src/config/generateToken.js")
const { redisClient } = await import("../src/config/redis.js")
const { User } = await import("../src/models/User.js")
const { Profile } = await import("../src/models/Profile.js")
const { PartnerPreference } = await import("../src/models/PartnerPreference.js")
const { Interest } = await import("../src/models/Interest.js")
const { Notification } = await import("../src/models/Notification.js")
const { default: adminService } = await import("../src/services/admin.service.js")

const makeUserQuery = (doc) =>
    Object.assign(Promise.resolve(doc), {
        select: async () => doc,
    })

const makeProfileQuery = (doc) =>
    Object.assign(Promise.resolve(doc), {
        populate: async () => doc,
    })

test("Production Express pipeline: PUT /api/v1/profiles/me saves multi-tab updates, tolerates whitespace, clears fields, and syncs User", async () => {
    assert.equal(config.env, "production")

    const userId = new mongoose.Types.ObjectId().toString()
    const profileId = new mongoose.Types.ObjectId().toString()
    const origUserFindById = User.findById
    const origUserFindByIdAndUpdate = User.findByIdAndUpdate
    const origUserUpdateOne = User.updateOne
    const origProfileFindOneAndUpdate = Profile.findOneAndUpdate
    const origProfileUpdateOne = Profile.updateOne

    let capturedProfileUpdate = null
    let capturedUserUpdate = null
    const userDoc = {
        _id: userId,
        name: "Initial Name",
        email: "aarav@merijodi.com",
        phone: "+919876543210",
        role: "user",
        status: "active",
        isApproved: true,
        approvalStatus: "approved",
        refreshTokenHashes: [],
        save: async () => {},
        toAuthJSON() {
            return { ...this, id: userId }
        },
    }

    User.findById = () => makeUserQuery(userDoc)
    User.updateOne = async () => ({ modifiedCount: 1 })
    User.findByIdAndUpdate = async (_id, update) => {
        capturedUserUpdate = update
        return { ...userDoc, ...update }
    }
    Profile.updateOne = async () => ({ modifiedCount: 1 })
    Profile.findOneAndUpdate = (_filter, updatePayload) => {
        capturedProfileUpdate = updatePayload
        return makeProfileQuery({
            _id: profileId,
            userId,
            name: updatePayload.$set?.name || "Aarav Rao",
            gender: updatePayload.$set?.gender || "male",
            heightCm: updatePayload.$set?.heightCm || 175,
            location: {
                city: "Hyderabad",
                state: "Telangana",
                country: "India",
                pincode: "500032",
                willingToRelocate: true,
            },
            family: { numSisters: 0 },
            education: { highestDegree: "B.Tech" },
            career: { occupation: "Senior Software Engineer" },
            aboutMe: "",
            photos: [{ url: "https://cdn.example.com/a.jpg" }],
            profileCompletionPct: 80,
        })
    }

    try {
        await redisClient.del(`user:${userId}`)
        const { accessToken } = await generateToken(userId)

        const res = await request(app)
            .put("/api/v1/profiles/me")
            .set("Origin", "https://www.merijodi.com")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                name: "Aarav Rao",
                gender: "Male",
                heightCm: 175,
                subCaste: "   ",
                gotham: "   ",
                rashi: "   ",
                nakshtra: "   ",
                location: {
                    city: "Hyderabad",
                    state: "Telangana",
                    country: "India",
                    pincode: "500032",
                    willingToRelocate: true,
                },
                education: { highestDegree: "B.Tech", graduationYear: null },
                career: { occupation: "Senior Software Engineer", annualIncome: "   " },
                family: { numBrothers: null, numSisters: 0 },
                aboutMe: "",
            })

        assert.equal(res.status, 200)
        assert.equal(res.headers["access-control-allow-origin"], "https://www.merijodi.com")
        assert.equal(res.body.success, true)
        assert.equal(capturedProfileUpdate.$unset["education.graduationYear"], "")
        assert.equal(capturedProfileUpdate.$unset["family.numBrothers"], "")
        assert.equal(capturedProfileUpdate.$set["family.numSisters"], 0)
        assert.equal(capturedProfileUpdate.$set.gender, "male")
        assert.equal(capturedProfileUpdate.$set.aboutMe, "")
        assert.deepEqual(capturedUserUpdate, {
            name: "Aarav Rao",
            gender: "male",
            location: "Hyderabad",
        })
    } finally {
        User.findById = origUserFindById
        User.findByIdAndUpdate = origUserFindByIdAndUpdate
        User.updateOne = origUserUpdateOne
        Profile.findOneAndUpdate = origProfileFindOneAndUpdate
        Profile.updateOne = origProfileUpdateOne
        await redisClient.del(`user:${userId}`)
        await redisClient.del(`refresh_token:${userId}`)
    }
})

test("Production Express pipeline: PUT /api/v1/preferences and PATCH/PUT /api/v1/interests/:id/accept work end-to-end", async () => {
    const userId = new mongoose.Types.ObjectId().toString()
    const receiverProfileId = new mongoose.Types.ObjectId().toString()
    const senderProfileId = new mongoose.Types.ObjectId().toString()
    const senderUserId = new mongoose.Types.ObjectId().toString()
    const interestId = new mongoose.Types.ObjectId().toString()

    const origUserFindById = User.findById
    const origUserUpdateOne = User.updateOne
    const origProfileFindOne = Profile.findOne
    const origProfileFindById = Profile.findById
    const origProfileUpdateOne = Profile.updateOne
    const origPrefFindOneAndUpdate = PartnerPreference.findOneAndUpdate
    const origInterestFindOne = Interest.findOne
    const origNotifCreate = Notification.create

    let savedPref = null
    const userDoc = {
        _id: userId,
        name: "Approved Member",
        email: "member@merijodi.com",
        role: "user",
        status: "active",
        isApproved: true,
        approvalStatus: "approved",
        refreshTokenHashes: [],
        save: async () => {},
        toAuthJSON() {
            return { ...this, id: userId }
        },
    }

    User.findById = () => makeUserQuery(userDoc)
    User.updateOne = async () => ({ modifiedCount: 1 })
    Profile.findOne = ({ userId: lookupUid }) =>
        makeProfileQuery({
            _id: receiverProfileId,
            userId: lookupUid || userId,
            gender: "male",
            profileCompletionPct: 80,
        })
    Profile.findById = (id) =>
        makeProfileQuery({
            _id: id,
            userId: id === senderProfileId ? senderUserId : userId,
            gender: "male",
            profileCompletionPct: 80,
        })
    Profile.updateOne = async () => ({ modifiedCount: 1 })
    PartnerPreference.findOneAndUpdate = async (_filter, update) => {
        savedPref = update.$set
        return { _id: "pref1", profileId: receiverProfileId, ...savedPref }
    }

    let interestStatus = "pending"
    Interest.findOne = async () => ({
        _id: interestId,
        senderProfileId,
        receiverProfileId,
        status: interestStatus,
        async save() {
            interestStatus = this.status
            return this
        },
    })
    Notification.create = async (payload) => ({ _id: "n1", ...payload })

    try {
        await redisClient.del(`user:${userId}`)
        const { accessToken } = await generateToken(userId)

        const prefRes = await request(app)
            .put("/api/v1/preferences")
            .set("Origin", "https://www.merijodi.com")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                ageMin: 24,
                ageMax: 30,
                heightMinCm: 152,
                heightMaxCm: 175,
                motherTongue: "   ",
                locations: ["Hyderabad", "Bengaluru"],
                location: "Hyderabad, Bengaluru",
                maritalStatus: ["never_married"],
                willingToRelocate: true,
            })

        assert.equal(prefRes.status, 200)
        assert.equal(prefRes.body.success, true)
        assert.equal(savedPref.gender, "female")
        assert.deepEqual(savedPref.locations, ["Hyderabad", "Bengaluru"])

        const patchRes = await request(app)
            .patch(`/api/v1/interests/${interestId}/accept`)
            .set("Origin", "https://www.merijodi.com")
            .set("Authorization", `Bearer ${accessToken}`)
        assert.equal(patchRes.status, 200)
        assert.equal(patchRes.body.data.status, "accepted")

        interestStatus = "pending"
        const putRes = await request(app)
            .put(`/api/v1/interests/${interestId}/accept`)
            .set("Authorization", `Bearer ${accessToken}`)
        assert.equal(putRes.status, 200)
        assert.equal(putRes.body.data.status, "accepted")
    } finally {
        User.findById = origUserFindById
        User.updateOne = origUserUpdateOne
        Profile.findOne = origProfileFindOne
        Profile.findById = origProfileFindById
        Profile.updateOne = origProfileUpdateOne
        PartnerPreference.findOneAndUpdate = origPrefFindOneAndUpdate
        Interest.findOne = origInterestFindOne
        Notification.create = origNotifCreate
        await redisClient.del(`user:${userId}`)
        await redisClient.del(`refresh_token:${userId}`)
    }
})

test("Production Express pipeline: POST /api/v1/photos runs Multer -> Controller -> Service and exposes clean 503 without stack", async () => {
    const userId = new mongoose.Types.ObjectId().toString()
    const origUserFindById = User.findById
    const origUserUpdateOne = User.updateOne
    const origProfileFindOne = Profile.findOne
    const origCloudName = config.cloudinary.cloudName

    User.findById = () =>
        makeUserQuery({
            _id: userId,
            name: "Photo Tester",
            role: "user",
            status: "active",
            isApproved: true,
            refreshTokenHashes: [],
            save: async () => {},
            toAuthJSON() {
                return { ...this, id: userId }
            },
        })
    User.updateOne = async () => ({ modifiedCount: 1 })
    Profile.findOne = () => makeProfileQuery({ _id: "p_photo", userId, photos: [] })

    try {
        await redisClient.del(`user:${userId}`)
        const { accessToken } = await generateToken(userId)
        config.cloudinary.cloudName = ""

        const tinyPng = Buffer.from(
            "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
            "hex"
        )
        const res = await request(app)
            .post("/api/v1/photos")
            .set("Origin", "https://www.merijodi.com")
            .set("Authorization", `Bearer ${accessToken}`)
            .attach("photo", tinyPng, { filename: "avatar.png", contentType: "image/png" })

        assert.equal(res.status, 503)
        assert.equal(res.body.success, false)
        assert.match(res.body.message, /photo upload storage is not configured/i)
        assert.equal(res.body.stack, undefined)
    } finally {
        User.findById = origUserFindById
        User.updateOne = origUserUpdateOne
        Profile.findOne = origProfileFindOne
        config.cloudinary.cloudName = origCloudName
        await redisClient.del(`user:${userId}`)
        await redisClient.del(`refresh_token:${userId}`)
    }
})

test("Production Express pipeline: admin approval preserves refresh session (SameSite=None cookies) and body logout revokes without cookies", async () => {
    const userId = new mongoose.Types.ObjectId().toString()
    const origUserFindById = User.findById
    const origUserUpdateOne = User.updateOne
    const origProfileFindOneAndUpdate = Profile.findOneAndUpdate
    const origProfileFindOne = Profile.findOne
    const origNotifCreate = Notification.create

    const userDoc = {
        _id: userId,
        name: "Pending Member",
        email: "pending@merijodi.com",
        role: "user",
        status: "pending_approval",
        isApproved: false,
        approvalStatus: "pending",
        refreshTokenHashes: [],
        save: async () => {},
        toAuthJSON() {
            return {
                _id: userId,
                id: userId,
                name: this.name,
                email: this.email,
                role: this.role,
                status: this.status,
                isApproved: this.isApproved,
                approvalStatus: this.approvalStatus,
            }
        },
    }

    User.findById = () => makeUserQuery(userDoc)
    User.updateOne = async () => {
        userDoc.refreshTokenHashes = []
        return { modifiedCount: 1 }
    }
    Profile.findOneAndUpdate = () => makeProfileQuery({ _id: "p_app", userId, isApproved: true })
    Profile.findOne = () => makeProfileQuery({ _id: "p_app", userId, isApproved: true })
    Notification.create = async (p) => ({ _id: "n2", ...p })

    try {
        await redisClient.del(`user:${userId}`)
        const { refreshToken } = await generateToken(userId)

        // Seed stale cache, then approve user
        await redisClient.setEx(`user:${userId}`, 300, JSON.stringify({ id: userId, isApproved: false }))
        await adminService.approveConfirmationUser(userId)

        // Cache was cleared & user still holds valid refresh token
        assert.equal(await redisClient.get(`user:${userId}`), null)

        const refreshRes = await request(app)
            .post("/api/auth/refresh")
            .set("Origin", "https://www.merijodi.com")
            .send({ refreshToken })

        assert.equal(refreshRes.status, 200)
        assert.equal(refreshRes.body.success, true)
        assert.ok(refreshRes.body.data.accessToken)
        assert.equal(refreshRes.body.data.refreshToken, refreshToken)
        const setCookies = refreshRes.headers["set-cookie"] || []
        assert.ok(setCookies.some((c) => /SameSite=None/i.test(c) && /Secure/i.test(c)))

        // Using refreshed accessToken immediately reflects approved status without cached pending status
        const meRes = await request(app)
            .get("/api/auth/me")
            .set("Origin", "https://www.merijodi.com")
            .set("Authorization", `Bearer ${refreshRes.body.data.accessToken}`)
        assert.equal(meRes.status, 200)
        assert.equal(meRes.body.data.user.isApproved, true)

        // Logout with refreshToken in body and NO cookies / NO Authorization header
        const logoutRes = await request(app)
            .post("/api/auth/logout")
            .set("Origin", "https://www.merijodi.com")
            .send({ refreshToken })

        assert.equal(logoutRes.status, 200)

        // Refreshing again with revoked token must return 401
        const afterLogoutRes = await request(app)
            .post("/api/auth/refresh")
            .set("Origin", "https://www.merijodi.com")
            .send({ refreshToken })

        assert.equal(afterLogoutRes.status, 401)
    } finally {
        User.findById = origUserFindById
        User.updateOne = origUserUpdateOne
        Profile.findOneAndUpdate = origProfileFindOneAndUpdate
        Profile.findOne = origProfileFindOne
        Notification.create = origNotifCreate
        await redisClient.del(`user:${userId}`)
        await redisClient.del(`refresh_token:${userId}`)
    }
})
