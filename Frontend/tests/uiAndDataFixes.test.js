import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { motherTongues, castesByLanguage, getCastesForLanguage } from "../src/utils/casteData.js"
import { parseHeightCm, buildFullProfileUpdatePayload } from "../src/api/profileApi.js"
import { formatHeight } from "../src/utils/formatters.js"
import { LEGAL_DOCUMENTS, LEGAL_CONTACT } from "../src/utils/legalContent.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendRoot = path.resolve(__dirname, "..")

test("Telugu is first in motherTongues and Padmashali is first in Telugu castes without duplicates", () => {
    assert.equal(motherTongues[0], "Telugu")
    assert.equal(castesByLanguage.Telugu[0], "Padmashali")
    assert.equal(
        castesByLanguage.Telugu.filter((c) => c === "Padmashali").length,
        1
    )
    assert.equal(getCastesForLanguage("", false)[0], "Padmashali")
    assert.ok(getCastesForLanguage("Marathi", false).includes("Padmashali"))
    assert.ok(!getCastesForLanguage("", false).includes("Other"))
    assert.ok(!getCastesForLanguage("English", false).includes("Other"))
})

test("formatHeight never renders 4ft 12in or 5ft 12in", () => {
    assert.equal(formatHeight(152), "5ft 0in (152cm)")
    assert.equal(formatHeight(182), "6ft 0in (182cm)")
})

test("parseHeightCm and buildFullProfileUpdatePayload handle all tabs and intentional field clearing", () => {
    assert.equal(parseHeightCm("5'0\""), 152)
    assert.equal(parseHeightCm("5'0'"), 152)
    assert.equal(parseHeightCm("5' 9\""), 175)
    assert.equal(parseHeightCm("5 ft 8 in"), 173)
    assert.equal(parseHeightCm("5'"), 152)
    assert.equal(parseHeightCm("5'11\""), 180)
    assert.equal(parseHeightCm("5.5 ft"), 168)
    assert.equal(parseHeightCm("4'12\""), undefined)

    const payload = buildFullProfileUpdatePayload({
        name: "Test Member",
        location: "Hyderabad",
        aboutMe: "",
        companyName: "",
        graduationYear: "",
        numBrothers: "",
        numSisters: "",
        motherTongue: "Telugu",
        religion: "Hindu",
        caste: "Padmashali",
        diet: "Vegetarian",
        hobbiesAndInterests: ["Reading"],
    })

    assert.equal(payload.aboutMe, "")
    assert.equal(payload.career.companyName, "")
    assert.equal(payload.education.graduationYear, null)
    assert.equal(payload.family.numBrothers, null)
    assert.equal(payload.family.numSisters, null)
    assert.equal(payload.caste, "Padmashali")
    assert.deepEqual(payload.hobbiesAndInterests, ["Reading"])

    const zeroSiblingPayload = buildFullProfileUpdatePayload({
        numBrothers: "0",
        numSisters: 0,
    })
    assert.equal(zeroSiblingPayload.family.numBrothers, 0)
    assert.equal(zeroSiblingPayload.family.numSisters, 0)
})

test("Legal documents contain all policies, required contacts, and no unreplaced bracket placeholders", () => {
    for (const key of ["terms", "privacy", "grievance"]) {
        assert.ok(LEGAL_DOCUMENTS[key], `Missing legal document: ${key}`)
    }
    const serialized = JSON.stringify({ LEGAL_CONTACT, LEGAL_DOCUMENTS })
    assert.ok(serialized.includes("Ashirwad Nagar, Kamatghar, Bhiwandi 421305"))
    assert.ok(serialized.includes("9545615866"))
    assert.ok(serialized.includes("grievance@merijodi.com"))
    assert.ok(serialized.includes("dpo@merijodi.com"))
    assert.ok(serialized.includes("support@merijodi.com"))
    assert.ok(!serialized.includes("[Name of DPO]"))
    assert.ok(!serialized.includes("[Grievance Officer Full Name]"))
    assert.ok(!serialized.includes("[Registered Address]"))
    assert.ok(!serialized.includes("[Contact Number]"))
    assert.ok(!serialized.includes("[WhatsApp Number]"))
})

test("SEO title, meta description, and robots.txt match document specification", () => {
    const html = fs.readFileSync(path.join(frontendRoot, "index.html"), "utf8")
    assert.ok(html.includes("<title>Best Telugu Matrimony Site | Matrimonial Portal for Padmashali</title>"))
    assert.ok(
        html.includes(
            "Searching for the Best Telugu Matrimony site? Explore Matches on MeriJodi is a Trusted Matrimonial Portal for Padmashali Marriage, Register Your Profile Free!"
        )
    )

    const robots = fs.readFileSync(path.join(frontendRoot, "public", "robots.txt"), "utf8")
    assert.ok(robots.includes("User-agent: Googlebot"))
    assert.ok(robots.includes("Disallow: /*-profiles"))
    assert.ok(robots.includes("User-agent: AdsBot-Google"))
    assert.ok(robots.includes("User-agent: Googlebot-Image"))
    assert.ok(robots.includes("Disallow: /Profile/"))
    assert.ok(robots.includes("Disallow: /Browse Match/"))
    assert.ok(robots.includes("Disallow: /Interest/"))
    assert.ok(robots.includes("Disallow: /Shortlist/"))
    assert.ok(robots.includes("Disallow: /Message/"))
})

test("Dashboards, forms, and auth pages remove dummy placeholders/student/Direct Input and use unified logo2.png", () => {
    const received = fs.readFileSync(path.join(frontendRoot, "src/Pages/InterestsReceivedDashboard.jsx"), "utf8")
    const sent = fs.readFileSync(path.join(frontendRoot, "src/Pages/SentInterestsDashboard.jsx"), "utf8")
    assert.ok(!received.includes("Premium Visibility"))
    assert.ok(!received.includes("Compatibility Insights"))
    assert.ok(!received.includes('"MUMBAI"'))
    assert.ok(!sent.includes("Classical Music"))
    assert.ok(!sent.includes("increase profile visibility by 25%"))

    for (const rel of [
        "src/Pages/SignUpPage.jsx",
        "src/Pages/LoginPage.jsx",
        "src/Pages/ForgotPasswordPage.jsx",
        "src/Pages/ResetPasswordPage.jsx",
        "src/Pages/AddDetailsManually.jsx",
    ]) {
        const src = fs.readFileSync(path.join(frontendRoot, rel), "utf8")
        assert.ok(src.includes("logo2.png"), `${rel} must use logo2.png`)
    }

    for (const rel of [
        "src/Components/PersonalDetails.jsx",
        "src/Components/EditProfileModal.jsx",
        "src/Components/PartnerPreferenceModal.jsx",
    ]) {
        const src = fs.readFileSync(path.join(frontendRoot, rel), "utf8")
        assert.ok(!/\bStudent\b/.test(src), `${rel} must not contain Student option`)
        assert.ok(!/Direct Input/i.test(src), `${rel} must not contain Direct Input`)
    }
})
