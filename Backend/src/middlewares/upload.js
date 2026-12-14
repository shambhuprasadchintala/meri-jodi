import multer from "multer"

const ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp", "gif", "heic", "heif", "avif"]
const ALLOWED_MIME_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/pjpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/heic",
    "image/heif",
    "image/avif",
]
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

// Use memory storage and stream directly to Cloudinary v2 via uploadStreamFromBuffer
const storage = multer.memoryStorage()

const fileFilter = (req, file, cb) => {
    const ext = file.originalname?.includes(".")
        ? file.originalname.split(".").pop().toLowerCase()
        : ""
    const mime = String(file.mimetype || "").toLowerCase()
    if (mime && !mime.startsWith("image/")) {
        cb(new Error(`Only ${ALLOWED_FORMATS.join(", ")} formats are allowed`), false)
        return
    }
    if (ALLOWED_FORMATS.includes(ext) || (!ext && ALLOWED_MIME_TYPES.includes(mime)) || ALLOWED_MIME_TYPES.includes(mime)) {
        cb(null, true)
    } else {
        cb(new Error(`Only ${ALLOWED_FORMATS.join(", ")} formats are allowed`), false)
    }
}

export const uploadPhoto = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
    },
})

export const uploadMultiplePhotos = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 6,
    },
})

export const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File size must be less than 5MB",
            })
        }
        if (err.code === "LIMIT_FILE_COUNT") {
            return res.status(400).json({
                success: false,
                message: "Too many files. Maximum 6 photos allowed",
            })
        }
        return res.status(400).json({
            success: false,
            message: err.message,
        })
    }
    if (err && err.message && err.message.includes("formats are allowed")) {
        return res.status(400).json({
            success: false,
            message: err.message,
        })
    }
    next(err)
}
