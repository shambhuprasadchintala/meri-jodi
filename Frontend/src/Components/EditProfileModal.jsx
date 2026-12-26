import { useState, useEffect, useRef } from "react"
import { X, Loader, Plus, Check } from "lucide-react"
import {
  updateProfile,
  buildFullProfileUpdatePayload,
  parseHeightCm,
} from "../api/profileApi"
import {
  motherTongues,
  religions,
  getCastesForLanguage,
} from "../utils/casteData"

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const EDUCATION_PRESETS = [
  "High School",
  "Diploma",
  "Bachelor's Degree",
  "Master's Degree",
  "MBA",
  "M.Tech",
  "PhD",
]

const OCCUPATION_PRESETS = [
  "Software Engineer",
  "Private Sector",
  "Doctor",
  "Teacher",
  "Business",
  "Government Employee",
  "Lawyer",
  "Self Employed",
]

const POPULAR_HOBBIES = [
  "Acting",
  "Adventure Sports",
  "Baking",
  "Alternative Healing/medicine",
  "Art/Handicraft",
  "Bike/car Enthusiast",
  "Book Clubs",
  "Cooking",
  "Dancing",
  "Fitness & Gym",
  "Gardening",
  "Gaming",
  "Movies & Cinema",
  "Music",
  "Pet Lover",
  "Photography",
  "Reading",
  "Swimming",
  "Technology",
  "Traveling",
  "Trekking",
  "Writing",
  "Yoga & Meditation",
  "Badminton",
  "Cricket",
  "Volunteering",
]

const SECTIONS = [
  { id: "personal", label: "Personal" },
  { id: "about", label: "About & Bio" },
  { id: "family", label: "Family" },
  { id: "career", label: "Career & Edu" },
  { id: "religion", label: "Religion" },
  { id: "lifestyle", label: "Lifestyle" },
]

const convertCmToFeetInches = (cm) => {
  if (!cm) return ""
  const totalInches = Math.round(Number(cm) / 2.54)
  const feet = Math.floor(totalInches / 12)
  const inches = totalInches % 12
  return `${feet}'${inches}"`
}

const buildInitialFormState = (profile) => ({
  // Personal
  name: profile.name || profile.userId?.name || "",
  phone: profile.userId?.phone || profile.phone || "",
  day: profile.dateOfBirth ? new Date(profile.dateOfBirth).getDate().toString() : "",
  month: profile.dateOfBirth ? MONTHS[new Date(profile.dateOfBirth).getMonth()] : "",
  year: profile.dateOfBirth ? new Date(profile.dateOfBirth).getFullYear().toString() : "",
  placeOfBirth: profile.placeOfBirth || "",
  timeOfBirth: profile.timeOfBirth || profile.birthTime || profile.birthTiming || "",
  gender: profile.gender || "",
  heightCm: profile.heightCm ? convertCmToFeetInches(profile.heightCm) : "",
  location: profile.location?.city || "",
  state: profile.location?.state || "",
  pincode: profile.location?.pincode || "",
  willingToRelocate: profile.location?.willingToRelocate ? "true" : "false",
  maritalStatus: profile.maritalStatus || "",
  manglik: profile.manglik || "",
  complexion: profile.complexion || "",

  // About
  aboutMe: profile.aboutMe || "",

  // Family
  motherTongue: profile.motherTongue || "",
  familyType: profile.family?.familyType || "",
  fatherOccupation: profile.family?.fatherOccupation || "",
  motherOccupation: profile.family?.motherOccupation || "",
  familyValues: profile.family?.familyValues || "",
  familyAffluence: profile.family?.familyAffluence || "",
  numBrothers: profile.family?.numBrothers !== undefined ? String(profile.family.numBrothers) : "",
  numSisters: profile.family?.numSisters !== undefined ? String(profile.family.numSisters) : "",

  // Career
  education: profile.education?.highestDegree || "",
  fieldOfStudy: profile.education?.fieldOfStudy || "",
  institution: profile.education?.institution || "",
  graduationYear: profile.education?.graduationYear ? String(profile.education.graduationYear) : "",
  occupation: profile.career?.occupation || "",
  companyName: profile.career?.companyName || "",
  industry: profile.career?.industry || "",
  annualIncome: profile.career?.annualIncome || "",
  workLocation: profile.career?.workLocation || "",

  // Religion
  religion: profile.religion || "",
  caste: profile.caste === "No Preference" ? "" : (profile.caste || ""),
  gotham: profile.gotham || "",
  rashi: profile.rashi || "",
  nakshtra: profile.nakshtra || "",

  // Lifestyle
  diet: profile.lifestyle?.diet || "",
  smoking: profile.lifestyle?.smoking ? "true" : "false",
  drinking: profile.lifestyle?.drinking ? "true" : "false",
  hobbiesAndInterests: Array.isArray(profile.hobbiesAndInterests) ? profile.hobbiesAndInterests : [],
})

const SelectWithOtherField = ({
  label,
  value,
  presets,
  placeholderSelect,
  placeholderCustom,
  resetKey,
  externalCustomInput = false,
  otherMode: controlledOtherMode,
  onOtherModeChange,
  onChange,
}) => {
  const cleanPresets = presets.filter((p) => p !== "Other")
  const [internalOtherMode, setInternalOtherMode] = useState(() =>
    Boolean(value && (value === "Other" || !cleanPresets.includes(value)))
  )
  const otherMode = controlledOtherMode !== undefined ? controlledOtherMode : internalOtherMode
  const setOtherMode = onOtherModeChange || setInternalOtherMode

  const [customDraft, setCustomDraft] = useState(() =>
    value && value !== "Other" && !cleanPresets.includes(value) ? value : ""
  )

  useEffect(() => {
    const isCustom = Boolean(value && (value === "Other" || !cleanPresets.includes(value)))
    setOtherMode(isCustom)
    setCustomDraft(isCustom && value !== "Other" ? value : "")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  const selectValue = otherMode ? "Other" : value || ""

  return (
    <div>
      <label className="min-h-[20px] flex items-center text-xs font-bold text-gray-700 mb-1.5 whitespace-nowrap">{label}</label>
      <select
        value={selectValue}
        onChange={(e) => {
          const picked = e.target.value
          if (picked === "Other") {
            setOtherMode(true)
            setCustomDraft("")
            onChange("")
          } else {
            setOtherMode(false)
            setCustomDraft("")
            onChange(picked)
          }
        }}
        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029] bg-white"
      >
        <option value="">{placeholderSelect}</option>
        {cleanPresets.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
        <option value="Other">Other</option>
      </select>
      {otherMode && !externalCustomInput && (
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder={placeholderCustom}
            value={customDraft}
            onChange={(e) => {
              const nextVal = e.target.value
              setCustomDraft(nextVal)
              onChange(nextVal)
            }}
            className="flex-1 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#842029]"
          />
          <button
            type="button"
            onClick={() => onChange(customDraft.trim())}
            disabled={!customDraft.trim()}
            className="px-3 py-1.5 rounded-xl bg-gray-800 text-white text-xs font-semibold hover:bg-black disabled:opacity-40 cursor-pointer"
          >
            Add
          </button>
        </div>
      )}
    </div>
  )
}

const EditProfileModal = ({ isOpen, section: initialSection = "personal", profile, onClose, onSuccess }) => {
  const [activeSection, setActiveSection] = useState(initialSection || "personal")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [customHobby, setCustomHobby] = useState("")
  const [customCasteDraft, setCustomCasteDraft] = useState("")
  const [casteOtherMode, setCasteOtherMode] = useState(false)
  const [formData, setFormData] = useState({})
  const [dirtyTabs, setDirtyTabs] = useState(() => new Set())
  const [resetTick, setResetTick] = useState(0)
  const initialAboutRef = useRef("")
  const formBodyRef = useRef(null)

  useEffect(() => {
    if (error && formBodyRef.current) {
      formBodyRef.current.scrollTo({ top: 0, behavior: "smooth" })
    }
  }, [error])

  useEffect(() => {
    if (initialSection) setActiveSection(initialSection)
  }, [initialSection, isOpen])

  useEffect(() => {
    if (profile && isOpen) {
      const initial = buildInitialFormState(profile)
      const langCastes = getCastesForLanguage(initial.motherTongue, false)
      const isCustomCaste = Boolean(
        initial.caste && (initial.caste === "Other" || !langCastes.includes(initial.caste))
      )
      setFormData(initial)
      setCasteOtherMode(isCustomCaste)
      setCustomCasteDraft(isCustomCaste && initial.caste !== "Other" ? initial.caste : "")
      initialAboutRef.current = initial.aboutMe || ""
      setDirtyTabs(new Set())
      setResetTick((n) => n + 1)
      setError(null)
    }
  }, [profile, isOpen])

  const markSectionDirty = (sectionId) => {
    setDirtyTabs((prev) => {
      if (prev.has(sectionId)) return prev
      const next = new Set(prev)
      next.add(sectionId)
      return next
    })
  }

  const updateFormField = (name, value, sectionId = activeSection) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    markSectionDirty(sectionId)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    const nextValue = name === "day" || name === "year" ? value.replace(/\D/g, "") : value
    updateFormField(name, nextValue, activeSection)
  }

  const toggleHobby = (hobby) => {
    setFormData((prev) => {
      const current = prev.hobbiesAndInterests || []
      const exists = current.includes(hobby)
      return {
        ...prev,
        hobbiesAndInterests: exists
          ? current.filter((h) => h !== hobby)
          : [...current, hobby],
      }
    })
    markSectionDirty("lifestyle")
  }

  const handleAddCustomHobby = (e) => {
    e.preventDefault()
    if (!customHobby.trim()) return
    const h = customHobby.trim()
    if (!formData.hobbiesAndInterests?.includes(h)) {
      setFormData((prev) => ({
        ...prev,
        hobbiesAndInterests: [...(prev.hobbiesAndInterests || []), h],
      }))
      markSectionDirty("lifestyle")
    }
    setCustomHobby("")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const hasAnyDobPart = Boolean(formData.day || formData.month || formData.year)
    if (hasAnyDobPart && (!formData.day || !formData.month || !formData.year)) {
      setError("Please complete Day, Month, and Year for your Date of Birth.")
      setActiveSection("personal")
      return
    }
    if (formData.day && formData.month && formData.year) {
      const mIndex = MONTHS.indexOf(formData.month)
      const dNum = Number(formData.day)
      const yNum = Number(formData.year)
      const testDate = new Date(yNum, mIndex, dNum)
      if (
        mIndex === -1 ||
        Number.isNaN(dNum) ||
        Number.isNaN(yNum) ||
        yNum < 1940 ||
        yNum > new Date().getFullYear() - 18 ||
        testDate.getFullYear() !== yNum ||
        testDate.getMonth() !== mIndex ||
        testDate.getDate() !== dNum
      ) {
        setError("Please enter a valid Date of Birth (must be at least 18 years old).")
        setActiveSection("personal")
        return
      }
    }

    const rawHeight = String(formData.heightCm ?? "").trim()
    if (rawHeight && !parseHeightCm(rawHeight)) {
      setError("Please enter a valid height between 100–250 cm or 3'0\"–8'11\" (e.g. 5'8\", 5 ft 8 in, or 173 cm).")
      setActiveSection("personal")
      return
    }

    const bio = formData.aboutMe?.trim() || ""
    const bioEdited = dirtyTabs.has("about") || bio !== initialAboutRef.current.trim()
    if (bioEdited && bio && bio.length < 20) {
      setError(`Bio must be at least 20 characters (currently ${bio.length} characters).`)
      setActiveSection("about")
      return
    }
    if (bioEdited && bio.length > 1000) {
      setError(`Bio must not exceed 1000 characters (currently ${bio.length} characters).`)
      setActiveSection("about")
      return
    }

    setLoading(true)
    try {
      const payload = buildFullProfileUpdatePayload(formData)
      if (Object.keys(payload).length === 0) {
        setError("No changes to save")
        setLoading(false)
        return
      }

      await updateProfile(payload)
      if (onSuccess) await onSuccess()
      onClose()
    } catch (err) {
      console.error("Failed to update profile:", err)
      const serverMessage = err.response?.data?.message || err.response?.data?.errors?.[0]?.message
      setError(serverMessage || "Failed to update profile. Please check your inputs.")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] shadow-2xl border border-[#FFE4E8] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Fixed Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h2 className="text-xl font-bold text-[#640515] font-serif">
              Edit Profile
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Update your matrimonial biodata &amp; preferences</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Fixed Section Tab Pills */}
        <div className="px-5 py-2.5 bg-gray-50/70 border-b border-gray-100 shrink-0 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id
            const isDirty = dirtyTabs.has(sec.id)
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveSection(sec.id)
                  setError(null)
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-[#842029] text-white shadow-xs scale-[1.02]"
                    : "bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/70"
                }`}
              >
                {sec.label}
                {isDirty && (
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-rose-200" : "bg-[#ED5463]"}`} />
                )}
              </button>
            )
          })}
        </div>

        {/* Scrollable Form Body */}
        <form ref={formBodyRef} id="edit-profile-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-xs text-red-700 font-medium animate-in fade-in">
              {error}
            </div>
          )}

          {/* 1. PERSONAL */}
          {activeSection === "personal" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Your full name"
                    value={formData.name || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder=""
                    value={formData.phone || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Date of Birth</label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    name="day"
                    placeholder="Day (DD)"
                    value={formData.day || ""}
                    onChange={handleChange}
                    maxLength="2"
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                  <select
                    name="month"
                    value={formData.month || ""}
                    onChange={handleChange}
                    className="border border-gray-200 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">Month</option>
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    name="year"
                    placeholder="Year (YYYY)"
                    value={formData.year || ""}
                    onChange={handleChange}
                    maxLength="4"
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029] bg-white"
                  >
                    <option value="">-- Select Gender --</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Height (e.g. 5'11" or 180cm)</label>
                  <input
                    type="text"
                    name="heightCm"
                    placeholder="5'11&quot; or 180 cm"
                    value={formData.heightCm || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Place of Birth</label>
                  <input
                    type="text"
                    name="placeOfBirth"
                    placeholder="City / District"
                    value={formData.placeOfBirth || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Time of Birth</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="09:30"
                      value={String(formData.timeOfBirth || "").replace(/\s*(AM|PM|am|pm)$/i, "").trim()}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9:]/g, "").slice(0, 5)
                        const period = String(formData.timeOfBirth || "").match(/PM/i) ? "PM" : "AM"
                        updateFormField("timeOfBirth", raw ? `${raw} ${period}` : "", "personal")
                      }}
                      className="flex-1 min-w-0 border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                    />
                    <select
                      value={String(formData.timeOfBirth || "").match(/PM/i) ? "PM" : "AM"}
                      onChange={(e) => {
                        const period = e.target.value
                        const raw = String(formData.timeOfBirth || "").replace(/\s*(AM|PM|am|pm)$/i, "").trim()
                        updateFormField("timeOfBirth", raw ? `${raw} ${period}` : "", "personal")
                      }}
                      className="w-18 border border-gray-200 rounded-xl px-2 py-2.5 text-xs font-semibold bg-white focus:outline-none focus:border-[#842029]"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Current City / Location</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="e.g. Mumbai, Maharashtra"
                    value={formData.location || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Marital Status</label>
                  <select
                    name="maritalStatus"
                    value={formData.maritalStatus || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">-- Select Status --</option>
                    <option value="never_married">Never Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                    <option value="awaiting_divorce">Awaiting Divorce</option>
                    <option value="separated">Separated</option>
                    <option value="annulled">Annulled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Manglik Status</label>
                  <select
                    name="manglik"
                    value={formData.manglik || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">-- Select Manglik --</option>
                    <option value="Non-Manglik">Non-Manglik</option>
                    <option value="Manglik">Manglik</option>
                    <option value="Anshik Manglik">Anshik Manglik</option>
                    <option value="Don't Know">Don't Know</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Complexion</label>
                  <select
                    name="complexion"
                    value={formData.complexion || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">-- Select Complexion --</option>
                    <option value="Fair">Fair</option>
                    <option value="Very Fair">Very Fair</option>
                    <option value="Wheatish">Wheatish</option>
                    <option value="Dusky">Dusky</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Willing to Relocate?</label>
                  <select
                    name="willingToRelocate"
                    value={formData.willingToRelocate || "false"}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 2. ABOUT & BIO */}
          {activeSection === "about" && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-gray-800">
                    About Yourself &amp; Partner Expectations
                  </label>
                  <span className={`text-[11px] font-semibold ${
                    (formData.aboutMe || "").length === 0 ? "text-gray-400" :
                    (formData.aboutMe || "").length < 50 ? "text-amber-600" :
                    (formData.aboutMe || "").length > 1000 ? "text-red-600" :
                    "text-emerald-600"
                  }`}>
                    {(formData.aboutMe || "").length}/1000 chars {(formData.aboutMe || "").length < 50 ? `(${50 - (formData.aboutMe || "").length} recommended)` : ""}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 mb-2">
                  Share your values, background, personality, and life goals (50 - 1000 characters recommended).
                </p>
              </div>

              <textarea
                name="aboutMe"
                rows={7}
                maxLength={1000}
                placeholder="Write a warm introduction about your personality, passions, upbringing, and what you value in life (50 to 250 characters). e.g. I am a motivated, hardworking, and positive person who enjoys learning new things, meeting people, and taking on new challenges. I believe in honesty, growth, and making the most of every opportunity."
                value={formData.aboutMe || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl p-4 text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-[#842029]"
              />
            </div>
          )}

          {/* 3. FAMILY */}
          {activeSection === "family" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Mother Tongue</label>
                  <select
                    name="motherTongue"
                    value={formData.motherTongue || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029] bg-white"
                  >
                    <option value="">-- Select Language --</option>
                    {motherTongues.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Family Type</label>
                  <select
                    name="familyType"
                    value={formData.familyType || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">-- Select Family Type --</option>
                    <option value="nuclear">Nuclear</option>
                    <option value="joint">Joint</option>
                    <option value="extended">Extended / Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Father's Occupation</label>
                  <input
                    type="text"
                    name="fatherOccupation"
                    placeholder="e.g. Businessman, Retired"
                    value={formData.fatherOccupation || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Mother's Occupation</label>
                  <input
                    type="text"
                    name="motherOccupation"
                    placeholder="e.g. Homemaker, Teacher"
                    value={formData.motherOccupation || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Family Values</label>
                  <select
                    name="familyValues"
                    value={formData.familyValues || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">-- Select Values --</option>
                    <option value="traditional">Traditional</option>
                    <option value="moderate">Moderate</option>
                    <option value="liberal">Liberal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Family Affluence</label>
                  <select
                    name="familyAffluence"
                    value={formData.familyAffluence || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">-- Select Affluence --</option>
                    <option value="middle">Middle Class</option>
                    <option value="upper_middle">Upper Middle Class</option>
                    <option value="affluent">Rich / Affluent</option>
                    <option value="lower_middle">Lower Middle Class</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Brothers</label>
                  <input
                    type="number"
                    name="numBrothers"
                    placeholder="0"
                    min="0"
                    value={formData.numBrothers ?? ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Sisters</label>
                  <input
                    type="number"
                    name="numSisters"
                    placeholder="0"
                    min="0"
                    value={formData.numSisters ?? ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. CAREER & EDUCATION */}
          {activeSection === "career" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <SelectWithOtherField
                  label="Highest Education"
                  value={formData.education || ""}
                  presets={EDUCATION_PRESETS}
                  placeholderSelect="Select Education"
                  placeholderCustom="Specify your education..."
                  resetKey={resetTick}
                  onChange={(val) => updateFormField("education", val, "career")}
                />

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Field of Study</label>
                  <input
                    type="text"
                    name="fieldOfStudy"
                    placeholder="e.g. Computer Science, Finance"
                    value={formData.fieldOfStudy || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">College / University</label>
                <input
                  type="text"
                  name="institution"
                  placeholder="e.g. IIT Bombay, Mumbai University"
                  value={formData.institution || ""}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <SelectWithOtherField
                  label="Occupation / Profession"
                  value={formData.occupation || ""}
                  presets={OCCUPATION_PRESETS}
                  placeholderSelect="Select Occupation"
                  placeholderCustom="Specify your occupation..."
                  resetKey={resetTick}
                  onChange={(val) => updateFormField("occupation", val, "career")}
                />

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Company / Organization</label>
                  <input
                    type="text"
                    name="companyName"
                    placeholder="e.g. Google, TCS, Self-employed"
                    value={formData.companyName || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Industry</label>
                  <input
                    type="text"
                    name="industry"
                    placeholder="e.g. IT, Healthcare"
                    value={formData.industry || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Annual Income</label>
                  <input
                    type="text"
                    name="annualIncome"
                    placeholder="e.g. ₹15-20 Lakhs"
                    value={formData.annualIncome || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Work Location</label>
                  <input
                    type="text"
                    name="workLocation"
                    placeholder="e.g. Mumbai / Remote"
                    value={formData.workLocation || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 5. RELIGION & ASTROLOGY */}
          {activeSection === "religion" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-start">
                <div>
                  <label className="min-h-[20px] flex items-center text-xs font-bold text-gray-700 mb-1.5 whitespace-nowrap">Mother Tongue</label>
                  <select
                    name="motherTongue"
                    value={formData.motherTongue || ""}
                    onChange={(e) => {
                      const nextLang = e.target.value
                      updateFormField("motherTongue", nextLang, "religion")
                      if (formData.caste && formData.caste !== "Other") {
                        const nextList = getCastesForLanguage(nextLang, false)
                        if (nextList.includes(formData.caste)) {
                          setCasteOtherMode(false)
                          setCustomCasteDraft("")
                        }
                      }
                    }}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029] bg-white"
                  >
                    <option value="">Select Language</option>
                    {motherTongues.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="min-h-[20px] flex items-center text-xs font-bold text-gray-700 mb-1.5 whitespace-nowrap">Religion</label>
                  <select
                    name="religion"
                    value={formData.religion || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029] bg-white"
                  >
                    <option value="">Select Religion</option>
                    {religions.map((rel) => (
                      <option key={rel} value={rel}>{rel}</option>
                    ))}
                  </select>
                </div>

                <SelectWithOtherField
                  label="Caste / Sub-caste"
                  value={formData.caste === "No Preference" ? "" : (formData.caste || "")}
                  presets={getCastesForLanguage(formData.motherTongue, false)}
                  placeholderSelect="Select Caste"
                  placeholderCustom="Write your caste / sub-caste..."
                  resetKey={resetTick}
                  externalCustomInput
                  otherMode={casteOtherMode}
                  onOtherModeChange={(isOther) => {
                    setCasteOtherMode(isOther)
                    if (isOther) setCustomCasteDraft("")
                  }}
                  onChange={(val) => updateFormField("caste", val, "religion")}
                />
              </div>

              {casteOtherMode && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Write your caste / sub-caste..."
                    value={customCasteDraft}
                    onChange={(e) => {
                      const nextVal = e.target.value
                      setCustomCasteDraft(nextVal)
                      updateFormField("caste", nextVal, "religion")
                    }}
                    className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#842029]"
                  />
                  <button
                    type="button"
                    onClick={() => updateFormField("caste", customCasteDraft.trim(), "religion")}
                    disabled={!customCasteDraft.trim()}
                    className="px-4 py-2 rounded-xl bg-gray-800 text-white text-xs font-semibold hover:bg-black disabled:opacity-40 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Gotra / Gotham</label>
                  <input
                    type="text"
                    name="gotham"
                    placeholder="e.g. Kashyap, Vashishta"
                    value={formData.gotham || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Rashi (Zodiac)</label>
                  <input
                    type="text"
                    name="rashi"
                    placeholder="e.g. Mesh, Vrishabh"
                    value={formData.rashi || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Nakshatra</label>
                  <input
                    type="text"
                    name="nakshtra"
                    placeholder="e.g. Rohini, Ashwini"
                    value={formData.nakshtra || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 6. LIFESTYLE & HOBBIES */}
          {activeSection === "lifestyle" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Diet Preference</label>
                  <select
                    name="diet"
                    value={formData.diet || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="">-- Select Diet --</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Eggetarian">Eggetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Jain">Jain</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Smoking</label>
                  <select
                    name="smoking"
                    value={formData.smoking || "false"}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="false">Non-Smoker</option>
                    <option value="true">Smoker</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Drinking</label>
                  <select
                    name="drinking"
                    value={formData.drinking || "false"}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#842029]"
                  >
                    <option value="false">Non-Drinker</option>
                    <option value="true">Drinker / Social</option>
                  </select>
                </div>
              </div>

              {/* Hobbies Chip Selector */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Hobbies &amp; Interests
                </label>
                <p className="text-[11px] text-gray-500 mb-2">
                  Select tags that describe what you enjoy doing
                </p>

                <div className="flex flex-wrap gap-1.5 mb-3 max-h-36 overflow-y-auto p-1 border border-gray-100 rounded-2xl bg-gray-50/50">
                  {POPULAR_HOBBIES.map((h) => {
                    const isSelected = formData.hobbiesAndInterests?.includes(h)
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => toggleHobby(h)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 border cursor-pointer ${
                          isSelected
                            ? "bg-[#842029] text-white border-[#842029] shadow-2xs"
                            : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                        {h}
                      </button>
                    )
                  })}
                </div>

                {/* Add Custom Hobby */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add other hobby..."
                    value={customHobby}
                    onChange={(e) => setCustomHobby(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleAddCustomHobby(e)
                      }
                    }}
                    className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#842029]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomHobby}
                    className="px-3.5 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Fixed Footer with Action Buttons */}
        <div className="p-4 sm:p-5 bg-gray-50/80 border-t border-gray-100 shrink-0 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 text-xs sm:text-sm font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-profile-form"
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-[#842029] text-white rounded-xl text-xs sm:text-sm font-semibold hover:bg-[#6b1b27] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            {loading && <Loader size={16} className="animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditProfileModal
