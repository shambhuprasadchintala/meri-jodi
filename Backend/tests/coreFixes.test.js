import test from "node:test"
import assert from "node:assert/strict"
import mongoose from "mongoose"
import request from "supertest"

process.env.NODE_ENV = process.env.NODE_ENV || "test"
process.env.DB_URI = process.env.DB_URI || "mongodb://localhost:27017/merijodi_test"
process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_123456"
process.env.REFRESH_SECRET = process.env.REFRESH_SECRET || "test_refresh_secret_123456"
process.env.CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "test_cloud"
process.env.CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || "test_key"
process.env.CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || "test_secret"

const { default: app } = await import("../src/app.js")
const { MARITAL_STATUS } = await import("../src/constants/index.js")
const { Interest } = await import("../src/models/Interest.js")
const { Profile } = await import("../src/models/Profile.js")
const { User } = await import("../src/models/User.js")
const { PartnerPreference } = await import("../src/models/PartnerPreference.js")
const { Block } = await import("../src/models/Block.js")
const { ProfileView } = await import("../src/models/ProfileView.js")
const { Shortlist } = await import("../src/models/Shortlist.js")
const { redisClient } = await import("../src/config/redis.js")
const { default: interestService } = await import("../src/services/interest.service.js")
const { default: matchingService } = await import("../src/services/matching.service.js")
const { default: profileService } = await import("../src/services/profile.service.js")
const { default: shortlistService } = await import("../src/services/shortlist.service.js")
const { default: photoService } = await import("../src/services/photo.service.js")
const { config } = await import("../src/config/config.js")
const { generateToken, verifyRefreshToken } = await import("../src/config/generateToken.js")

test("CORS preflight includes PATCH method and production origin", async () => {
    const res = await request(app)
        .options("/api/v1/interests/507f1f77bcf86cd799439011/respond")
        .set("Origin", "https://www.merijodi.com")
        .set("Access-Control-Request-Method", "PATCH")

    assert.equal(res.status, 204)
    assert.equal(res.headers["access-control-allow-origin"], "https://www.merijodi.com")
    assert.ok(res.headers["access-control-allow-methods"].includes("PATCH"))
})

test("MARITAL_STATUS includes separated and annulled", () => {
    assert.equal(MARITAL_STATUS.SEPARATED, "separated")
    assert.equal(MARITAL_STATUS.ANNULLED, "annulled")
})

test("InterestService.respond handles ObjectId without ReferenceError and updates status", async () => {
    const receiverId = new mongoose.Types.ObjectId().toString()
    const interestId = new mongoose.Types.ObjectId().toString()
    let savedDoc = null

    const origFindOne = Interest.findOne
    Interest.findOne = async () => ({
        _id: interestId,
        receiverProfileId: receiverId,
        status: "pending",
        async save() {
            savedDoc = this
            return this
        },
    })

    try {
        const result = await interestService.respond(interestId, receiverId, "accepted")
        assert.equal(result.status, "accepted")
        assert.ok(savedDoc.respondedAt instanceof Date)
    } finally {
        Interest.findOne = origFindOne
    }
})

test("InterestService.send blocks same-gender interest requests", async () => {
    const senderId = new mongoose.Types.ObjectId().toString()
    const receiverId = new mongoose.Types.ObjectId().toString()
    const origFindById = Profile.findById

    Profile.findById = (id) => ({
        select: async () => (id === senderId ? { _id: senderId, gender: "male" } : { _id: receiverId, gender: "male" }),
        then(resolve, reject) {
            return Promise.resolve({ _id: id, gender: "male" }).then(resolve, reject)
        },
    })

    try {
        await assert.rejects(
            () => interestService.send(senderId, receiverId),
            /opposite-gender/i
        )
    } finally {
        Profile.findById = origFindById
    }
})

test("MatchingService scores No Preference fairly and enforces opposite-gender fallback without User ReferenceError", async () => {
    const score = matchingService._calculateCompatibility(
        { religion: "Hindu", caste: "Padmashali", location: { city: "Hyderabad" } },
        {
            religion: "Hindu",
            caste: "Padmashali",
            location: { city: "Hyderabad" },
            motherTongue: "Telugu",
            education: { highestDegree: "B.Tech" },
            lifestyle: { diet: "Vegetarian" },
            maritalStatus: "never_married",
            age: 26,
        },
        {
            religion: "Hindu",
            caste: "No Preference",
            motherTongue: "",
            education: "No Preference",
            diet: "No Preference",
            maritalStatus: [],
            ageMin: 22,
            ageMax: 30,
            locations: ["Hyderabad"],
        }
    )
    assert.equal(score, 100)

    const profileId = new mongoose.Types.ObjectId().toString()
    const userId = new mongoose.Types.ObjectId().toString()
    const capturedQueries = []

    const origProfileFindById = Profile.findById
    const origUserFindById = User.findById
    const origPrefFindOne = PartnerPreference.findOne
    const origBlockFind = Block.find
    const origInterestFind = Interest.find
    const origProfileFind = Profile.find
    const origProfileCount = Profile.countDocuments

    Profile.findById = async () => ({ _id: profileId, userId, gender: "" })
    User.findById = () => ({
        select: async () => ({ _id: userId, gender: "male" }),
    })
    PartnerPreference.findOne = async () => ({ profileId, gender: "female" })
    Block.find = async () => []
    Interest.find = () => ({ select: async () => [] })
    Profile.find = (q) => {
        capturedQueries.push(q)
        return {
            sort: () => ({
                limit: () => ({
                    populate: () => ({
                        lean: async () => [],
                    }),
                }),
            }),
        }
    }
    Profile.countDocuments = async () => 0

    try {
        await matchingService.findMatches(profileId)
        assert.equal(capturedQueries.length, 2)
        for (const q of capturedQueries) {
            assert.ok(q.gender?.$in?.includes("female"))
            assert.ok(!q.gender?.$in?.includes("male"))
        }
    } finally {
        Profile.findById = origProfileFindById
        User.findById = origUserFindById
        PartnerPreference.findOne = origPrefFindOne
        Block.find = origBlockFind
        Interest.find = origInterestFind
        Profile.find = origProfileFind
        Profile.countDocuments = origProfileCount
    }
})

test("ProfileService._calculateCompletion includes family and hobbies and ProfileService.update supports clearing fields", async () => {
    const emptyScore = profileService._calculateCompletion({})
    assert.equal(emptyScore, 0)

    const fullScore = profileService._calculateCompletion({
        name: "Test Member",
        dateOfBirth: new Date("1997-01-01"),
        gender: "male",
        location: { city: "Hyderabad" },
        heightCm: 175,
        religion: "Hindu",
        motherTongue: "Telugu",
        maritalStatus: "never_married",
        education: { highestDegree: "B.Tech" },
        career: { occupation: "Software Engineer", annualIncome: "18 LPA" },
        family: { fatherOccupation: "Business" },
        hobbiesAndInterests: ["Reading"],
        aboutMe: "Raised in a caring traditional family who values warmth and respect.",
        photos: [{ url: "https://example.com/a.jpg", isPrimary: true }],
    })
    assert.equal(fullScore, 100)

    const userId = new mongoose.Types.ObjectId().toString()
    let capturedUpdate = null
    const origFindOneAndUpdate = Profile.findOneAndUpdate
    Profile.findOneAndUpdate = (_filter, updateObj) => {
        capturedUpdate = updateObj
        return {
            populate: async () => null,
        }
    }

    try {
        await profileService.update(userId, {
            aboutMe: "",
            career: { companyName: "" },
            education: { graduationYear: null },
            family: { familyType: "" },
        })
        assert.equal(capturedUpdate.$set.aboutMe, "")
        assert.equal(capturedUpdate.$set["career.companyName"], "")
        assert.ok("education.graduationYear" in capturedUpdate.$unset)
        assert.ok("family.familyType" in capturedUpdate.$unset)
    } finally {
        Profile.findOneAndUpdate = origFindOneAndUpdate
    }
})

test("verifyRefreshToken survives Redis reset via MongoDB hash fallback", async () => {
    const userId = new mongoose.Types.ObjectId().toString()
    const origUserFindById = User.findById
    let persistedDoc = {
        _id: userId,
        refreshTokenHashes: [],
        async save() {
            return this
        },
    }

    User.findById = () => ({
        select: async () => persistedDoc,
    })

    try {
        const { refreshToken } = await generateToken(userId, null)
        assert.equal(persistedDoc.refreshTokenHashes.length, 1)

        // Simulate Redis / Render in-memory cold restart wipe
        await redisClient.del(`refresh_token:${userId}`)

        const decoded = await verifyRefreshToken(refreshToken)
        assert.ok(decoded)
        assert.equal(decoded.userId, userId)
    } finally {
        User.findById = origUserFindById
    }
})

test("InterestService.respond enforces receiver authorization on already-responded fallback (prevents IDOR)", async () => {
    const actualReceiverId = new mongoose.Types.ObjectId().toString()
    const attackerId = new mongoose.Types.ObjectId().toString()
    const interestId = new mongoose.Types.ObjectId().toString()

    const origFindOne = Interest.findOne
    const origFindById = Interest.findById
    Interest.findOne = async () => null
    Interest.findById = () => ({
        select: async () => ({ _id: interestId, receiverProfileId: actualReceiverId, status: "accepted" }),
    })

    try {
        await assert.rejects(
            () => interestService.respond(interestId, attackerId, "accepted"),
            (err) => err.statusCode === 403
        )
    } finally {
        Interest.findOne = origFindOne
        Interest.findById = origFindById
    }
})

test("ProfileService.search strictly enforces opposite gender even with explicit gender query param", async () => {
    const callerUserId = new mongoose.Types.ObjectId().toString()
    let capturedQuery = null

    const origProfileFindOne = Profile.findOne
    const origUserFindById = User.findById
    const origBlockFind = Block.find
    const origProfileFind = Profile.find
    const origProfileCount = Profile.countDocuments

    Profile.findOne = () => ({
        select: async () => ({ _id: new mongoose.Types.ObjectId(), gender: "" }),
    })
    User.findById = () => ({
        select: async () => ({ _id: callerUserId, gender: "male" }),
    })
    Block.find = async () => []
    Profile.find = (q) => {
        capturedQuery = q
        return {
            sort: () => ({
                skip: () => ({
                    limit: () => ({
                        populate: () => ({
                            lean: async () => [{ _id: "1", name: "Test", isPhotoHidden: true, photos: [{ url: "secret" }] }],
                        }),
                    }),
                }),
            }),
        }
    }
    Profile.countDocuments = async () => 1

    try {
        const result = await profileService.search({ gender: "male" }, { excludeUserId: callerUserId })
        assert.ok(capturedQuery.gender instanceof Object)
        assert.equal(capturedQuery.gender.$regex.source, "^female$")
        assert.deepEqual(result.profiles[0].photos, [])
    } finally {
        Profile.findOne = origProfileFindOne
        User.findById = origUserFindById
        Block.find = origBlockFind
        Profile.find = origProfileFind
        Profile.countDocuments = origProfileCount
    }
})

test("ShortlistService and ProfileService.getWhoViewedMe mask hidden photos", async () => {
    const profileId = new mongoose.Types.ObjectId().toString()
    const userId = new mongoose.Types.ObjectId().toString()
    const origShortlistFind = Shortlist.find
    const origProfileFindOne = Profile.findOne
    const origViewFind = ProfileView.find

    Shortlist.find = () => ({
        sort: () => ({
            populate: () => ({
                lean: async () => [
                    {
                        _id: "s1",
                        shortlistedProfileId: {
                            _id: "p2",
                            name: "Hidden User",
                            isPhotoHidden: true,
                            photos: [{ url: "https://secret.img/a.jpg" }],
                        },
                    },
                ],
            }),
        }),
    })
    Profile.findOne = async () => ({ _id: profileId, userId })
    ProfileView.find = () => ({
        sort: () => ({
            limit: () => ({
                populate: () => ({
                    lean: async () => [
                        {
                            _id: "v1",
                            viewerProfileId: {
                                _id: "p3",
                                name: "Viewer Hidden",
                                isPhotoHidden: true,
                                photos: [{ url: "https://secret.img/b.jpg" }],
                            },
                        },
                    ],
                }),
            }),
        }),
    })

    try {
        const shortlisted = await shortlistService.getShortlisted(profileId)
        assert.deepEqual(shortlisted[0].shortlistedProfileId.photos, [])

        const viewed = await profileService.getWhoViewedMe(userId)
        assert.deepEqual(viewed[0].profile.photos, [])
    } finally {
        Shortlist.find = origShortlistFind
        Profile.findOne = origProfileFindOne
        ProfileView.find = origViewFind
    }
})

test("PhotoService.upload handles empty files and missing Cloudinary config cleanly", async () => {
    const userId = new mongoose.Types.ObjectId().toString()
    const origProfileFindOne = Profile.findOne
    const origCloudName = config.cloudinary.cloudName
    Profile.findOne = async () => ({ _id: "p1", userId, photos: [] })

    try {
        await assert.rejects(
            () => photoService.upload(userId, { buffer: Buffer.alloc(0) }),
            (err) => err.statusCode === 400
        )

        config.cloudinary.cloudName = ""
        await assert.rejects(
            () => photoService.upload(userId, { buffer: Buffer.from("fake-image-bytes") }),
            (err) => err.statusCode === 503 && err.expose === true
        )
    } finally {
        Profile.findOne = origProfileFindOne
        config.cloudinary.cloudName = origCloudName
    }
})

