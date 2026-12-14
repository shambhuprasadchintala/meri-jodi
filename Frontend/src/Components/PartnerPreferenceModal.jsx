import { useState, useEffect, useRef } from "react"
import { X, Target, Save, Check, MapPin, Plus } from "lucide-react"
import {
    motherTongues,
    religions,
    getCastesForLanguage,
} from "../utils/casteData"

const MARITAL_STATUSES = [
    "never_married",
    "divorced",
    "widowed",
    "awaiting_divorce",
    "separated",
    "annulled",
]

const DIET_OPTIONS = ["Vegetarian", "Non-Vegetarian", "Eggetarian", "Jain", "Vegan"]

const EDUCATIONS = [
    "High School",
    "Diploma",
    "Bachelor's Degree",
    "Master's Degree",
    "MBA",
    "M.Tech",
    "PhD",
]

const OCCUPATIONS = [
    "Software Engineer",
    "Private Sector",
    "Doctor",
    "Teacher",
    "Business",
    "Government Employee",
    "Lawyer",
    "Self Employed",
]

const INCOME_RANGES = [
    "Below ₹2 LPA",
    "₹2 - ₹5 LPA",
    "₹5 - ₹10 LPA",
    "₹10 - ₹20 LPA",
    "₹20 - ₹35 LPA",
    "₹35 - ₹50 LPA",
    "Above ₹50 LPA",
]

// Decimal feet choices 4.0 ft to 7.0 ft (per user specification)
const DECIMAL_FEET_OPTIONS = Array.from({ length: 31 }, (_, idx) => (4 + idx * 0.1).toFixed(1))

const cmToDecimalFt = (cm, fallbackFt = "4.0") => {
    const num = Number(cm)
    if (!num || Number.isNaN(num)) return fallbackFt
    const snapped = Math.min(7.0, Math.max(4.0, Math.round((num / 30.48) * 10) / 10))
    return snapped.toFixed(1)
}

const decimalFtToCm = (ftStr) => Math.round(Number(ftStr) * 30.48)

const AGE_OPTIONS = Array.from({ length: 63 }, (_, i) => 18 + i)

const DEFAULT_PREFERENCES = {
    ageMin: 21,
    ageMax: 30,
    heightMinCm: 122,
    heightMaxCm: 189,
    motherTongue: "",
    religion: "",
    caste: "",
    location: "",
    locations: [],
    education: "",
    occupation: "",
    annualIncome: "",
    diet: "",
    hobbiesAndInterests: [],
    maritalStatus: [],
    willingToRelocate: false,
}

const PreferenceSelectWithOther = ({
    label,
    value,
    options,
    selectPlaceholder,
    customPlaceholder,
    resetKey,
    onChange,
}) => {
    const cleanOptions = options.filter((opt) => opt !== "Other")
    const isPresetOrNoPref = !value || value === "No Preference" || cleanOptions.includes(value)
    const [otherActive, setOtherActive] = useState(value === "Other" || !isPresetOrNoPref)
    const [customText, setCustomText] = useState(!isPresetOrNoPref && value !== "Other" ? value : "")

    useEffect(() => {
        const known = !value || value === "No Preference" || cleanOptions.includes(value)
        if (value === "Other" || !known) {
            setOtherActive(true)
            setCustomText(value === "Other" ? "" : value)
        } else {
            setOtherActive(false)
            setCustomText("")
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resetKey])

    const selectVal = otherActive ? "Other" : value || ""

    return (
        <div>
            <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-1">
                {label}
            </label>
            <select
                value={selectVal}
                onChange={(e) => {
                    const nextVal = e.target.value
                    if (nextVal === "Other") {
                        setOtherActive(true)
                        setCustomText("")
                        onChange("")
                    } else {
                        setOtherActive(false)
                        setCustomText("")
                        onChange(nextVal)
                    }
                }}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-[#842029] outline-none"
            >
                <option value="">{selectPlaceholder}</option>
                <option value="No Preference">No Preference</option>
                {cleanOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
                <option value="Other">Other</option>
            </select>
            {otherActive && (
                <div className="mt-2 flex gap-2">
                    <input
                        type="text"
                        placeholder={customPlaceholder}
                        value={customText}
                        onChange={(e) => {
                            const txt = e.target.value
                            setCustomText(txt)
                            onChange(txt)
                        }}
                        className="flex-1 px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs focus:bg-white focus:border-[#842029] outline-none"
                    />
                    <button
                        type="button"
                        onClick={() => onChange(customText.trim())}
                        disabled={!customText.trim()}
                        className="px-3.5 py-2 rounded-full bg-gray-800 text-white text-xs font-semibold hover:bg-black disabled:opacity-40 cursor-pointer"
                    >
                        Add
                    </button>
                </div>
            )}
        </div>
    )
}

export default function PartnerPreferenceModal({ isOpen, preferences, onClose, onSave }) {
    const [heightUnit, setHeightUnit] = useState("ft")
    const [formData, setFormData] = useState(DEFAULT_PREFERENCES)
    const [locationInput, setLocationInput] = useState("")
    const [casteOtherMode, setCasteOtherMode] = useState(false)
    const [customCasteInput, setCustomCasteInput] = useState("")
    const [resetTick, setResetTick] = useState(0)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const modalScrollRef = useRef(null)

    useEffect(() => {
        if (error && modalScrollRef.current) {
            modalScrollRef.current.scrollTo({ top: 0, behavior: "smooth" })
        }
    }, [error])

    useEffect(() => {
        if (!isOpen) return
        setError("")
        setLocationInput("")

        if (preferences) {
            const rawLocs = Array.isArray(preferences.locations) && preferences.locations.length > 0
                ? preferences.locations
                : preferences.location
                ? preferences.location.split(",").map((l) => l.trim()).filter(Boolean)
                : []

            const minA = preferences.ageMin ? Number(preferences.ageMin) : 21
            let maxA = preferences.ageMax ? Number(preferences.ageMax) : 30
            if (maxA < minA) maxA = minA

            const langCastes = getCastesForLanguage(preferences.motherTongue, false)
            const prefCaste = preferences.caste || ""
            const isCustomCaste = Boolean(
                prefCaste && prefCaste !== "No Preference" && prefCaste !== "Other" && !langCastes.includes(prefCaste)
            )
            setCasteOtherMode(prefCaste === "Other" || isCustomCaste)
            setCustomCasteInput(isCustomCaste ? prefCaste : "")

            setFormData({
                ageMin: minA,
                ageMax: maxA,
                heightMinCm: preferences.heightMinCm || 122,
                heightMaxCm: preferences.heightMaxCm || 189,
                motherTongue: preferences.motherTongue || "",
                religion: preferences.religion || "",
                caste: prefCaste,
                location: preferences.location || rawLocs.join(", "),
                locations: rawLocs,
                education: preferences.education || "",
                occupation: preferences.occupation || "",
                annualIncome: preferences.annualIncome || "",
                diet: preferences.diet || "",
                hobbiesAndInterests: Array.isArray(preferences.hobbiesAndInterests) ? preferences.hobbiesAndInterests : [],
                maritalStatus: Array.isArray(preferences.maritalStatus) ? preferences.maritalStatus : [],
                willingToRelocate: preferences.willingToRelocate || false,
            })
        } else {
            setCasteOtherMode(false)
            setCustomCasteInput("")
            setFormData(DEFAULT_PREFERENCES)
        }
        setResetTick((n) => n + 1)
    }, [preferences, isOpen])

    if (!isOpen) return null

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }))
    }

    const handleMinAgeChange = (val) => {
        const minVal = Number(val) || 18
        setFormData((prev) => {
            const nextMax = Number(prev.ageMax) < minVal ? minVal : prev.ageMax
            return { ...prev, ageMin: minVal, ageMax: nextMax }
        })
    }

    const handleAddLocation = (e) => {
        if (e) e.preventDefault()
        const loc = locationInput.trim()
        if (!loc) return

        const current = formData.locations || []
        if (current.length >= 10) {
            setError("Maximum 10 preferred locations allowed.")
            return
        }

        if (current.some((l) => l.toLowerCase() === loc.toLowerCase())) {
            setLocationInput("")
            return
        }

        const updated = [...current, loc]
        setFormData((prev) => ({
            ...prev,
            locations: updated,
            location: updated.join(", "),
        }))
        setLocationInput("")
        setError("")
    }

    const handleRemoveLocation = (locToRemove) => {
        setFormData((prev) => {
            const updated = (prev.locations || []).filter((l) => l !== locToRemove)
            return {
                ...prev,
                locations: updated,
                location: updated.join(", "),
            }
        })
    }

    const handleMaritalToggle = (status) => {
        setFormData((prev) => {
            const current = prev.maritalStatus || []
            if (current.includes(status)) {
                return { ...prev, maritalStatus: current.filter((s) => s !== status) }
            }
            return { ...prev, maritalStatus: [...current, status] }
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        const minAge = Number(formData.ageMin) || 18
        const maxAge = Number(formData.ageMax) || minAge

        if (minAge < 18) {
            setError("Minimum age must be at least 18.")
            return
        }
        if (maxAge < minAge) {
            setError(`Maximum age must be greater than or equal to minimum age (${minAge}).`)
            return
        }

        const minHeight = Number(formData.heightMinCm) || undefined
        const maxHeight = Number(formData.heightMaxCm) || undefined
        if (minHeight && maxHeight && minHeight > maxHeight) {
            setError("Minimum height must be less than or equal to maximum height.")
            return
        }

        let locs = Array.isArray(formData.locations) ? [...formData.locations] : []
        const pendingLoc = locationInput.trim()
        if (pendingLoc && !locs.some((l) => l.toLowerCase() === pendingLoc.toLowerCase()) && locs.length < 10) {
            locs.push(pendingLoc)
        }

        setLoading(true)
        try {
            const payload = {
                ...formData,
                ageMin: minAge,
                ageMax: maxAge,
                heightMinCm: minHeight,
                heightMaxCm: maxHeight,
                locations: locs,
                location: locs.join(", "),
            }
            await onSave(payload)
            onClose()
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save partner preferences.")
        } finally {
            setLoading(false)
        }
    }

    const minA = Number(formData.ageMin) || 18
    const minFtDisplay = cmToDecimalFt(formData.heightMinCm, "4.0")
    const maxFtDisplay = cmToDecimalFt(formData.heightMaxCm, "6.2")
    const casteList = getCastesForLanguage(formData.motherTongue, false)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div ref={modalScrollRef} className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#FFE4E8]">
                {/* Modal Header */}
                <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#FFF0F2] flex items-center justify-center text-[#842029]">
                            <Target size={22} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-[#842029] font-serif">
                                Ideal Partner Preferences
                            </h2>
                            <p className="text-xs text-gray-500">
                                Specify your criteria to get high-compatibility match recommendations
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
                    {error && (
                        <div className="p-3.5 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs sm:text-sm font-medium">
                            {error}
                        </div>
                    )}

                    {/* Age Preference Range */}
                    <div>
                        <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                            Age Preference Range
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-xs text-gray-500">Min Age</span>
                                <select
                                    name="ageMin"
                                    value={minA}
                                    onChange={(e) => handleMinAgeChange(e.target.value)}
                                    className="w-full mt-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-[#842029] outline-none"
                                >
                                    {AGE_OPTIONS.map((age) => (
                                        <option key={age} value={age}>{age} yrs</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500">Max Age</span>
                                <select
                                    name="ageMax"
                                    value={formData.ageMax}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, ageMax: Number(e.target.value) }))}
                                    className="w-full mt-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-[#842029] outline-none"
                                >
                                    {AGE_OPTIONS.filter((age) => age >= minA).map((age) => (
                                        <option key={age} value={age}>{age} yrs</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Height Range (FT 4.0-7.0 default + CM toggle) */}
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                                Height Range:{" "}
                                {heightUnit === "ft"
                                    ? `${minFtDisplay} ft - ${maxFtDisplay} ft`
                                    : `${formData.heightMinCm} cm - ${formData.heightMaxCm} cm`}
                            </label>
                            <div className="inline-flex rounded-full bg-gray-100 p-0.5 text-[11px] font-semibold">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData((prev) => ({
                                            ...prev,
                                            heightMaxCm: Math.max(Number(prev.heightMinCm) || 122, Number(prev.heightMaxCm) || 122),
                                        }))
                                        setHeightUnit("ft")
                                    }}
                                    className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                                        heightUnit === "ft" ? "bg-[#842029] text-white" : "text-gray-600"
                                    }`}
                                >
                                    FT
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setHeightUnit("cm")}
                                    className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                                        heightUnit === "cm" ? "bg-[#842029] text-white" : "text-gray-600"
                                    }`}
                                >
                                    CM
                                </button>
                            </div>
                        </div>

                        {heightUnit === "ft" ? (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-gray-500">Min Height (ft)</span>
                                    <select
                                        value={minFtDisplay}
                                        onChange={(e) => {
                                            const nextMinCm = decimalFtToCm(e.target.value)
                                            setFormData((prev) => ({
                                                ...prev,
                                                heightMinCm: nextMinCm,
                                                heightMaxCm: Math.max(nextMinCm, Number(prev.heightMaxCm) || nextMinCm),
                                            }))
                                        }}
                                        className="w-full mt-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-[#842029] outline-none"
                                    >
                                        {DECIMAL_FEET_OPTIONS.map((ft) => (
                                            <option key={ft} value={ft}>{ft} ft</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <span className="text-xs text-gray-500">Max Height (ft)</span>
                                    <select
                                        value={maxFtDisplay}
                                        onChange={(e) => {
                                            const nextMaxCm = decimalFtToCm(e.target.value)
                                            setFormData((prev) => ({
                                                ...prev,
                                                heightMaxCm: nextMaxCm,
                                            }))
                                        }}
                                        className="w-full mt-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-[#842029] outline-none"
                                    >
                                        {DECIMAL_FEET_OPTIONS.filter((ft) => Number(ft) >= Number(minFtDisplay)).map((ft) => (
                                            <option key={ft} value={ft}>{ft} ft</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-gray-500">Min Height (cm)</span>
                                    <input
                                        type="number"
                                        name="heightMinCm"
                                        min="120"
                                        max="220"
                                        value={formData.heightMinCm}
                                        onChange={handleChange}
                                        className="w-full mt-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-[#842029] outline-none"
                                    />
                                </div>
                                <div>
                                    <span className="text-xs text-gray-500">Max Height (cm)</span>
                                    <input
                                        type="number"
                                        name="heightMaxCm"
                                        min="120"
                                        max="220"
                                        value={formData.heightMaxCm}
                                        onChange={handleChange}
                                        className="w-full mt-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-[#842029] outline-none"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Multi-Location Tags */}
                    <div>
                        <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-1">
                            Preferred Locations / States (Optional, up to 10)
                        </label>
                        <p className="text-xs text-gray-500 mb-2">
                            Type a city or state and press Enter or Add, or leave empty to match all locations.
                        </p>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    value={locationInput}
                                    placeholder="e.g. Hyderabad, Mumbai, Telangana"
                                    onChange={(e) => setLocationInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault()
                                            handleAddLocation()
                                        }
                                    }}
                                    disabled={(formData.locations || []).length >= 10}
                                    className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-[#842029] outline-none"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handleAddLocation}
                                disabled={!locationInput.trim() || (formData.locations || []).length >= 10}
                                className="px-4 py-2.5 bg-[#842029] text-white rounded-xl text-xs font-semibold hover:bg-[#6b1b27] disabled:opacity-40 flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                                <Plus size={14} /> Add
                            </button>
                        </div>

                        {(formData.locations || []).length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2.5 p-2.5 bg-gray-50 rounded-2xl border border-gray-100">
                                {(formData.locations || []).map((loc, idx) => (
                                    <span
                                        key={idx}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FFF0F2] text-[#842029] border border-[#F1AEB4]/60 shadow-2xs"
                                    >
                                        <MapPin size={11} className="text-[#842029]" />
                                        {loc}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveLocation(loc)}
                                            className="hover:text-red-800 transition-colors cursor-pointer"
                                            title={`Remove ${loc}`}
                                        >
                                            <X size={13} />
                                        </button>
                                    </span>
                                ))}
                                <span className="text-[10px] text-gray-400 self-center ml-auto">
                                    {(formData.locations || []).length}/10 selected
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Language, Religion & Caste - aligned horizontally */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                        <div>
                            <label className="min-h-[20px] flex items-center text-xs font-bold text-gray-800 uppercase tracking-wider mb-1 whitespace-nowrap">
                                Mother Tongue
                            </label>
                            <select
                                name="motherTongue"
                                value={formData.motherTongue || ""}
                                onChange={(e) => {
                                    const nextLang = e.target.value
                                    setFormData((prev) => ({ ...prev, motherTongue: nextLang }))
                                    if (formData.caste && formData.caste !== "No Preference" && formData.caste !== "Other") {
                                        const nextList = getCastesForLanguage(nextLang, false)
                                        if (nextList.includes(formData.caste)) {
                                            setCasteOtherMode(false)
                                            setCustomCasteInput("")
                                        }
                                    }
                                }}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-[#842029] outline-none"
                            >
                                <option value="">Any Language</option>
                                {motherTongues.map((lang) => (
                                    <option key={lang} value={lang}>
                                        {lang}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="min-h-[20px] flex items-center text-xs font-bold text-gray-800 uppercase tracking-wider mb-1 whitespace-nowrap">
                                Religion
                            </label>
                            <select
                                name="religion"
                                value={formData.religion}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-[#842029] outline-none"
                            >
                                <option value="">Any Religion</option>
                                {religions.map((rel) => (
                                    <option key={rel} value={rel}>
                                        {rel}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="min-h-[20px] flex items-center text-xs font-bold text-gray-800 uppercase tracking-wider mb-1 whitespace-nowrap">
                                Caste / Sub-Caste
                            </label>
                            <select
                                name="caste"
                                value={casteOtherMode ? "Other" : formData.caste || "No Preference"}
                                onChange={(e) => {
                                    const picked = e.target.value
                                    if (picked === "Other") {
                                        setCasteOtherMode(true)
                                        setCustomCasteInput("")
                                        setFormData((prev) => ({ ...prev, caste: "" }))
                                    } else {
                                        setCasteOtherMode(false)
                                        setCustomCasteInput("")
                                        setFormData((prev) => ({ ...prev, caste: picked }))
                                    }
                                }}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-[#842029] outline-none"
                            >
                                <option value="No Preference">No Preference (Open)</option>
                                {casteList.map((caste) => (
                                    <option key={caste} value={caste}>
                                        {caste}
                                    </option>
                                ))}
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    {casteOtherMode && (
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Write preferred caste / sub-caste..."
                                value={customCasteInput}
                                onChange={(e) => {
                                    const val = e.target.value
                                    setCustomCasteInput(val)
                                    setFormData((prev) => ({ ...prev, caste: val }))
                                }}
                                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs focus:bg-white focus:border-[#842029] outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setFormData((prev) => ({ ...prev, caste: customCasteInput.trim() }))}
                                disabled={!customCasteInput.trim()}
                                className="px-4 py-2 rounded-full bg-gray-800 text-white text-xs font-semibold hover:bg-black disabled:opacity-40 cursor-pointer"
                            >
                                Add
                            </button>
                        </div>
                    )}

                    {/* Education & Occupation */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                        <PreferenceSelectWithOther
                            label="Minimum Education"
                            value={formData.education}
                            options={EDUCATIONS}
                            selectPlaceholder="Select Education"
                            customPlaceholder="Specify custom education..."
                            resetKey={resetTick}
                            onChange={(val) => setFormData((prev) => ({ ...prev, education: val }))}
                        />
                        <PreferenceSelectWithOther
                            label="Preferred Occupation"
                            value={formData.occupation}
                            options={OCCUPATIONS}
                            selectPlaceholder="Select Occupation"
                            customPlaceholder="Specify custom occupation..."
                            resetKey={resetTick}
                            onChange={(val) => setFormData((prev) => ({ ...prev, occupation: val }))}
                        />
                    </div>

                    {/* Annual Income & Diet */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                        <PreferenceSelectWithOther
                            label="Annual Income Preference"
                            value={formData.annualIncome}
                            options={INCOME_RANGES}
                            selectPlaceholder="Select Income Range"
                            customPlaceholder="Specify custom income (e.g. ₹15+ LPA)..."
                            resetKey={resetTick}
                            onChange={(val) => setFormData((prev) => ({ ...prev, annualIncome: val }))}
                        />
                        <div>
                            <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-1">
                                Diet Preference
                            </label>
                            <select
                                name="diet"
                                value={formData.diet}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-[#842029] outline-none"
                            >
                                <option value="">Any Diet</option>
                                {DIET_OPTIONS.map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Marital Status Multi-Select */}
                    <div>
                        <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                            Acceptable Marital Status
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {MARITAL_STATUSES.map((status) => {
                                const active = formData.maritalStatus.includes(status)
                                const label = status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
                                return (
                                    <button
                                        key={status}
                                        type="button"
                                        onClick={() => handleMaritalToggle(status)}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                                            active
                                                ? "bg-[#842029] text-white border-[#842029]"
                                                : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                                        }`}
                                    >
                                        {active && <Check size={12} />}
                                        {label}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-2.5 rounded-full bg-[#842029] text-white font-semibold text-xs sm:text-sm hover:bg-[#6b1b27] transition-all flex items-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? (
                                <>Saving...</>
                            ) : (
                                <>
                                    <Save size={16} /> Save Preferences
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
