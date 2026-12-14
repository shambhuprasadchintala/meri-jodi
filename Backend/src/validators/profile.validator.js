import { body, query } from "express-validator"
import { GENDER, MARITAL_STATUS, FAMILY_TYPE, FAMILY_VALUES, FAMILY_AFFLUENCE, PROFILE_CREATED_BY } from "../constants/index.js"

const genderValues = Object.values(GENDER)
const maritalStatusValues = Object.values(MARITAL_STATUS)
const familyTypeValues = Object.values(FAMILY_TYPE)
const familyValuesValues = Object.values(FAMILY_VALUES)
const familyAffluenceValues = Object.values(FAMILY_AFFLUENCE)
const createdByValues = Object.values(PROFILE_CREATED_BY)

const sanitizeGender = (val) => {
    if (!val || typeof val !== "string") return undefined
    const s = val.trim().toLowerCase()
    if (s.includes("female") || s === "bride") return "female"
    if (s.includes("male") || s === "bridegroom") return "male"
    return genderValues.includes(s) ? s : undefined
}
const sanitizeMaritalStatus = (val) => {
    if (!val || typeof val !== "string") return undefined
    const s = val.trim().toLowerCase().replace(/[\s-]+/g, "_")
    if (s === "never" || s === "never_married") return "never_married"
    return maritalStatusValues.includes(s) ? s : undefined
}
const sanitizeFamilyType = (val) => {
    if (!val || typeof val !== "string") return undefined
    const s = val.trim().toLowerCase()
    if (s === "other" || s.includes("extended")) return "extended"
    return familyTypeValues.includes(s) ? s : undefined
}
const sanitizeFamilyValues = (val) => {
    if (!val || typeof val !== "string") return undefined
    const s = val.trim().toLowerCase()
    return familyValuesValues.includes(s) ? s : undefined
}
const sanitizeFamilyAffluence = (val) => {
    if (!val || typeof val !== "string") return undefined
    const s = val.trim().toLowerCase().replace(/[\s-]+/g, "_")
    if (s.includes("upper_middle")) return "upper_middle"
    if (s.includes("lower_middle")) return "lower_middle"
    if (s.includes("middle")) return "middle"
    if (s.includes("affluent") || s.includes("rich")) return "affluent"
    return familyAffluenceValues.includes(s) ? s : undefined
}

const optionalText = (field, max = 100, message) => {
    const chain = body(field)
        .trim()
        .optional({ values: "falsy" })
        .isLength({ min: 1, max })
    return message ? chain.withMessage(message) : chain
}

const optionalEnum = (field, values, sanitizer) => {
    let chain = body(field).trim().optional({ values: "falsy" })
    if (sanitizer) chain = chain.customSanitizer(sanitizer)
    return values ? chain.isIn(values) : chain
}

const optionalBool = (field) =>
    body(field)
        .optional({ values: "falsy" })
        .customSanitizer((v) => v === true || v === "true")
        .isBoolean()

const sharedProfileValidators = [
    optionalText("name", 100, "Name must be between 1 and 100 characters"),
    body("dateOfBirth")
        .trim()
        .optional({ values: "falsy" })
        .isISO8601()
        .withMessage("Invalid date format"),
    optionalText("placeOfBirth", 100),
    optionalText("timeOfBirth", 120),
    body("heightCm")
        .optional({ values: "falsy" })
        .isFloat({ min: 100, max: 250 })
        .withMessage("Height must be between 100 and 250 cm"),
    optionalText("religion", 120),
    optionalText("caste", 120),
    optionalText("subCaste", 120),
    optionalEnum("maritalStatus", maritalStatusValues, sanitizeMaritalStatus),
    optionalText("aboutMe", 2000, "About me must not exceed 2000 characters"),
    optionalText("motherTongue", 120),
    optionalText("location.city", 100),
    optionalText("location.state", 100),
    optionalText("location.country", 100),
    optionalText("location.pincode", 15),
    optionalBool("location.willingToRelocate"),
    optionalText("education.highestDegree", 100),
    optionalText("education.fieldOfStudy", 100),
    optionalText("education.institution", 200),
    body("education.graduationYear")
        .optional({ values: "falsy" })
        .isInt({ min: 1950, max: 2030 }),
    optionalText("career.occupation", 100),
    optionalText("career.companyName", 200),
    optionalText("career.industry", 100),
    optionalText("career.annualIncome", 120),
    optionalText("career.workLocation", 100),
    optionalText("family.fatherOccupation", 100),
    optionalText("family.motherOccupation", 100),
    body("family.numBrothers")
        .optional({ values: "falsy" })
        .isInt({ min: 0, max: 20 }),
    body("family.numSisters")
        .optional({ values: "falsy" })
        .isInt({ min: 0, max: 20 }),
    optionalEnum("family.familyType", familyTypeValues, sanitizeFamilyType),
    optionalEnum("family.familyValues", familyValuesValues, sanitizeFamilyValues),
    optionalEnum("family.familyAffluence", familyAffluenceValues, sanitizeFamilyAffluence),
    optionalText("family.familyLocation", 100),
    optionalText("lifestyle.diet", 100),
    optionalBool("lifestyle.smoking"),
    optionalBool("lifestyle.drinking"),
    optionalText("lifestyle.habits", 200),
    optionalText("lifestyle.fitness", 200),
    body("hobbiesAndInterests")
        .optional({ values: "falsy" })
        .isArray(),
    body("hobbies")
        .optional({ values: "falsy" })
        .isArray(),
    optionalText("gotra", 120),
    optionalText("nakshatra", 120),
    optionalText("gotham", 120),
    optionalText("rashi", 120),
    optionalText("nakshtra", 120),
    optionalText("manglik", 120),
    optionalText("complexion", 120),
    optionalEnum("createdBy", createdByValues),
]

export const createProfile = [
    optionalEnum("gender", null, sanitizeGender),
    ...sharedProfileValidators,
]

export const updateProfile = [
    optionalEnum("gender", genderValues, sanitizeGender),
    ...sharedProfileValidators,
]

export const searchProfiles = [
    query("religion").optional().trim().isLength({ min: 1, max: 50 }),
    query("caste").optional().trim().isLength({ min: 1, max: 50 }),
    query("minAge")
        .optional()
        .isInt({ min: 18, max: 80 }),
    query("maxAge")
        .optional()
        .isInt({ min: 18, max: 80 }),
    query("gender")
        .optional()
        .isIn(genderValues),
    query("maritalStatus")
        .optional()
        .isIn(maritalStatusValues),
    query("city").optional().trim().isLength({ min: 1, max: 100 }),
    query("state").optional().trim().isLength({ min: 1, max: 100 }),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 50 }),
]
