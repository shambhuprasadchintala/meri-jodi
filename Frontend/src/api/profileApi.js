import axiosInstance from "./axiosInstance.js"

const PROFILE_BASE = "/profiles"

const unwrap = (response) => response.data?.data ?? response.data

const MONTHS = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
}

const getDateOfBirth = (formData) => {
  const day = String(formData.day || "").padStart(2, "0")
  const monthRaw = formData.month || ""
  const month = MONTHS[monthRaw] || String(monthRaw).padStart(2, "0")
  const year = formData.year
  if (!day || !month || !year) return undefined
  return `${year}-${month}-${day}`
}

export const parseHeightCm = (height) => {
  if (!height && height !== 0) return undefined
  const value = String(height).trim()
  if (!value) return undefined

  // Whole feet with trailing quote e.g. "5'"
  const wholeFeetQuoteMatch = value.match(/^(\d+)\s*'$/)
  if (wholeFeetQuoteMatch) {
    const feet = Number(wholeFeetQuoteMatch[1])
    if (feet >= 3 && feet <= 8) return Math.round(feet * 30.48)
  }

  // Explicit decimal feet e.g. "5.5 ft" or "5.5ft"
  const decimalFeetMatch = value.match(/^(\d+(?:\.\d+)?)\s*(?:ft|feet)$/i)
  if (decimalFeetMatch) {
    const feetDec = Number(decimalFeetMatch[1])
    if (feetDec >= 3 && feetDec <= 8) {
      return Math.round(feetDec * 30.48)
    }
  }

  // Match 5'11", 5'0', 5'11, 5,11, 5.11, 5 11, 5ft 11, 5 ft 8 in
  const feetInchesMatch = value.match(/^(\d+)\s*(?:'|\.|,|\s|ft|feet)\s*(\d+)?\s*(?:"|'|''|in|inches)?$/i)
  if (feetInchesMatch && feetInchesMatch[2] !== undefined) {
    const feet = Number(feetInchesMatch[1])
    const inches = Number(feetInchesMatch[2])
    if (feet >= 3 && feet <= 8 && inches >= 0 && inches < 12) {
      return Math.round((feet * 12 + inches) * 2.54)
    }
  }

  // Pure cm number (e.g. 175 or 175 cm)
  const cmMatch = value.match(/^(\d{3}(?:\.\d+)?)(?:\s*cm)?$/i)
  if (cmMatch) {
    const cm = Math.round(Number(cmMatch[1]))
    if (cm >= 100 && cm <= 250) return cm
  }

  return undefined
}

export const getMyProfile = async () => {
  try {
    const response = await axiosInstance.get(`${PROFILE_BASE}/me`)
    return unwrap(response)
  } catch (err) {
    if (err.response?.status === 404) return null
    throw err
  }
}

// [COMMENTED OUT: AI BIO GENERATION & CHAT SUGGESTIONS]
export const generateAIBio = async (profileDetails) => {
  // AI bio generation disabled - returns standard template
  return `Hello! I am ${profileDetails?.name || "Member"}, based in ${profileDetails?.location || "India"}. I consider myself a grounded individual with a modern outlook and respect for traditional family values.`
}

export const getChatSuggestions = async (partnerDetails, lastMessage = "", category = "icebreaker") => {
  // AI chat suggestions disabled - returns static friendly conversation starters
  const firstName = partnerDetails?.name ? partnerDetails.name.split(" ")[0] : "there"
  return [
    `Hi ${firstName}! I came across your profile and would love to connect.`,
    `Hello ${firstName}! How is your day going?`,
    `Namaste ${firstName}! I'd love to know more about your hobbies and interests.`,
    `Hi ${firstName}! I liked your profile and thought we might share similar values.`,
  ]
}

export const buildProfilePayload = (formData) => {
  const dateOfBirth = getDateOfBirth(formData)
  const maritalStatus = formData.maritalStatus
    ? formData.maritalStatus === "never"
      ? "never_married"
      : formData.maritalStatus
    : undefined

  const payload = {
    name: formData.name?.trim() || undefined,
    dateOfBirth,
    timeOfBirth: (formData.timeOfBirth || formData.birthTiming || formData.birthTime)?.trim() || undefined,
    placeOfBirth: formData.birthPlace || formData.placeOfBirth || undefined,
    gender: formData.gender ? String(formData.gender).toLowerCase() : undefined,
    motherTongue: formData.motherTongue || undefined,
    aboutMe: formData.about || formData.aboutMe || undefined,
    heightCm: parseHeightCm(formData.height || formData.heightCm),
    religion: formData.religion || undefined,
    caste: formData.caste || undefined,
    gotham: formData.gotham || formData.gotra || undefined,
    rashi: formData.rashi || undefined,
    nakshtra: formData.nakshtra || formData.nakshatra || undefined,
    manglik: formData.manglik || undefined,
    complexion: formData.complexion || undefined,
    maritalStatus,
    hobbiesAndInterests: Array.isArray(formData.hobbies)
      ? formData.hobbies
      : Array.isArray(formData.hobbiesAndInterests)
      ? formData.hobbiesAndInterests
      : undefined,
    location: {
      city: formData.location || formData.city || undefined,
      state: formData.state || undefined,
      country: formData.country || "India",
      pincode: formData.pincode || undefined,
      willingToRelocate: formData.willingToRelocate === true || formData.willingToRelocate === "true",
    },
    education: {
      highestDegree: formData.education || formData.highestDegree || undefined,
      institution: formData.institution || undefined,
      fieldOfStudy: formData.fieldOfStudy || undefined,
      graduationYear: formData.graduationYear ? Number(formData.graduationYear) : undefined,
    },
    career: {
      occupation: formData.occupation || undefined,
      companyName: formData.company || formData.companyName || undefined,
      annualIncome: formData.income || formData.annualIncome || undefined,
      industry: formData.industry || undefined,
      workLocation: formData.workLocation || undefined,
    },
    family: {
      fatherOccupation: formData.fatherOccupation || undefined,
      motherOccupation: formData.motherOccupation || undefined,
      familyType: formData.familyType || undefined,
      familyValues: formData.familyValues || undefined,
      familyAffluence: formData.familyAffluence || undefined,
      numBrothers: formData.numBrothers !== undefined && formData.numBrothers !== "" ? Number(formData.numBrothers) : undefined,
      numSisters: formData.numSisters !== undefined && formData.numSisters !== "" ? Number(formData.numSisters) : undefined,
    },
    lifestyle: {
      diet: formData.diet || undefined,
      smoking: formData.smoking === true || formData.smoking === "true",
      drinking: formData.drinking === true || formData.drinking === "true",
    },
    agreedToTerms: formData.acceptTerms || formData.agreedToTerms || undefined,
    phone: formData.phone?.trim() || undefined,
  }

  return payload
}

export const createProfile = async (formData) => {
  try {
    const response = await axiosInstance.post(PROFILE_BASE, formData)
    return unwrap(response)
  } catch (err) {
    if (err.response?.status === 409) {
      // Profile already exists from signup skeleton, update it instead
      const updateRes = await axiosInstance.put(`${PROFILE_BASE}/me`, formData)
      return unwrap(updateRes)
    }
    throw err
  }
}

export const updateProfile = async (partialData) => {
  const response = await axiosInstance.put(`${PROFILE_BASE}/me`, partialData)
  return unwrap(response)
}

export const buildPersonalDetailsPayload = (formData) => {
  const payload = {}
  if (formData.name !== undefined) payload.name = String(formData.name || "").trim()
  if (formData.phone?.trim()) payload.phone = formData.phone.trim()
  if (formData.day && formData.month && formData.year) {
    const dob = getDateOfBirth(formData)
    if (dob) payload.dateOfBirth = dob
  }
  if (formData.placeOfBirth !== undefined) payload.placeOfBirth = String(formData.placeOfBirth || "").trim()
  if (formData.timeOfBirth !== undefined || formData.birthTiming !== undefined || formData.birthTime !== undefined) {
    payload.timeOfBirth = String(formData.timeOfBirth || formData.birthTiming || formData.birthTime || "").trim()
  }
  if (formData.gender?.trim()) payload.gender = String(formData.gender).toLowerCase().trim()
  if (formData.heightCm !== undefined) {
    const rawH = String(formData.heightCm || "").trim()
    if (rawH === "") {
      payload.heightCm = null
    } else {
      const h = parseHeightCm(rawH)
      if (h) payload.heightCm = h
    }
  }
  if (
    formData.location !== undefined ||
    formData.city !== undefined ||
    formData.state !== undefined ||
    formData.pincode !== undefined ||
    formData.willingToRelocate !== undefined
  ) {
    payload.location = {
      city: String(formData.location ?? formData.city ?? "").trim(),
      state: String(formData.state || "").trim(),
      country: String(formData.country || "India").trim() || "India",
      pincode: String(formData.pincode || "").trim(),
      willingToRelocate: formData.willingToRelocate === true || formData.willingToRelocate === "true",
    }
  }
  if (formData.maritalStatus?.trim()) {
    const ms = formData.maritalStatus.trim()
    payload.maritalStatus = ms === "never" ? "never_married" : ms
  }
  if (formData.aboutMe !== undefined) payload.aboutMe = String(formData.aboutMe || "").trim()
  if (formData.manglik !== undefined) payload.manglik = String(formData.manglik || "").trim()
  if (formData.complexion !== undefined) payload.complexion = String(formData.complexion || "").trim()
  return payload
}

export const buildFamilyPayload = (formData) => {
  const payload = {}
  const family = {}
  if (formData.motherTongue !== undefined) payload.motherTongue = String(formData.motherTongue || "").trim()
  if (formData.familyType !== undefined) family.familyType = String(formData.familyType || "").trim()
  if (formData.fatherOccupation !== undefined) family.fatherOccupation = String(formData.fatherOccupation || "").trim()
  if (formData.motherOccupation !== undefined) family.motherOccupation = String(formData.motherOccupation || "").trim()
  if (formData.familyValues !== undefined) family.familyValues = String(formData.familyValues || "").trim()
  if (formData.familyAffluence !== undefined) family.familyAffluence = String(formData.familyAffluence || "").trim()
  if (formData.numBrothers !== undefined) {
    if (formData.numBrothers === "" || formData.numBrothers === null) {
      family.numBrothers = null
    } else {
      const b = Number(formData.numBrothers)
      if (!isNaN(b)) family.numBrothers = b
    }
  }
  if (formData.numSisters !== undefined) {
    if (formData.numSisters === "" || formData.numSisters === null) {
      family.numSisters = null
    } else {
      const s = Number(formData.numSisters)
      if (!isNaN(s)) family.numSisters = s
    }
  }
  if (Object.keys(family).length) payload.family = family
  return payload
}

export const buildCareerEducationPayload = (formData) => {
  const payload = {}
  const education = {}
  const career = {}
  if (formData.education !== undefined) education.highestDegree = String(formData.education || "").trim()
  if (formData.fieldOfStudy !== undefined) education.fieldOfStudy = String(formData.fieldOfStudy || "").trim()
  if (formData.institution !== undefined) education.institution = String(formData.institution || "").trim()
  if (formData.graduationYear !== undefined) {
    if (formData.graduationYear === "" || formData.graduationYear === null) {
      education.graduationYear = null
    } else {
      const yr = Number(formData.graduationYear)
      if (!isNaN(yr)) education.graduationYear = yr
    }
  }
  if (formData.occupation !== undefined) career.occupation = String(formData.occupation || "").trim()
  if (formData.companyName !== undefined) career.companyName = String(formData.companyName || "").trim()
  if (formData.industry !== undefined) career.industry = String(formData.industry || "").trim()
  if (formData.annualIncome !== undefined) career.annualIncome = String(formData.annualIncome || "").trim()
  if (formData.workLocation !== undefined) career.workLocation = String(formData.workLocation || "").trim()
  if (Object.keys(education).length) payload.education = education
  if (Object.keys(career).length) payload.career = career
  return payload
}

export const buildReligionPayload = (formData) => {
  const payload = {}
  if (formData.motherTongue !== undefined) payload.motherTongue = String(formData.motherTongue || "").trim()
  if (formData.religion !== undefined) payload.religion = String(formData.religion || "").trim()
  if (formData.caste !== undefined) payload.caste = String(formData.caste || "").trim()
  if (formData.gotham !== undefined) payload.gotham = String(formData.gotham || "").trim()
  if (formData.rashi !== undefined) payload.rashi = String(formData.rashi || "").trim()
  if (formData.nakshtra !== undefined) payload.nakshtra = String(formData.nakshtra || "").trim()
  if (formData.manglik !== undefined) payload.manglik = String(formData.manglik || "").trim()
  return payload
}

export const buildLifestylePayload = (formData) => {
  const payload = {}
  const lifestyle = {}
  if (formData.diet !== undefined) lifestyle.diet = String(formData.diet || "").trim()
  if (formData.smoking !== undefined && formData.smoking !== "") lifestyle.smoking = formData.smoking === "true" || formData.smoking === true
  if (formData.drinking !== undefined && formData.drinking !== "") lifestyle.drinking = formData.drinking === "true" || formData.drinking === true
  if (Object.keys(lifestyle).length) payload.lifestyle = lifestyle
  if (formData.aboutMe !== undefined) payload.aboutMe = String(formData.aboutMe || "").trim()
  if (Array.isArray(formData.hobbiesAndInterests)) payload.hobbiesAndInterests = formData.hobbiesAndInterests
  return payload
}

export const buildFullProfileUpdatePayload = (formData) => ({
  ...buildPersonalDetailsPayload(formData),
  ...buildFamilyPayload(formData),
  ...buildCareerEducationPayload(formData),
  ...buildReligionPayload(formData),
  ...buildLifestylePayload(formData),
})
