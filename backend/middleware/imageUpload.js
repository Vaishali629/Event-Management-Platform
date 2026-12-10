const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const multer = require("multer");
const HttpError = require("../utils/HttpError");

const uploadDirectory = path.join(__dirname, "..", "uploads");

const getImageExtension = (buffer) => {
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) return "png";
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) return "webp";
  return null;
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 2 },
  fileFilter: (_req, file, callback) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.mimetype)) {
      return callback(new HttpError(400, "Upload a PNG, JPEG, or WebP image."));
    }
    callback(null, true);
  }
});

const imageUpload = (fields) => (req, res, next) => {
  upload.fields(fields)(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        return next(new HttpError(status, status === 413
          ? "Each image must be 5 MB or smaller."
          : "The uploaded image files are invalid."));
      }
      return next(error);
    }

    for (const files of Object.values(req.files || {})) {
      for (const file of files) {
        file.extension = getImageExtension(file.buffer);
        if (!file.extension) return next(new HttpError(400, "The uploaded file is not a supported image."));
      }
    }
    next();
  });
};

const saveUploadedImage = async (file) => {
  if (!file) return undefined;
  await fs.mkdir(uploadDirectory, { recursive: true });
  const filename = `${crypto.randomUUID()}.${file.extension}`;
  await fs.writeFile(path.join(uploadDirectory, filename), file.buffer, { flag: "wx" });
  return `/uploads/${filename}`;
};

const removeUploadedImage = async (imageUrl) => {
  if (!imageUrl || !/^\/uploads\/[a-f0-9-]+\.(png|jpg|webp)$/.test(imageUrl)) return;
  await fs.rm(path.join(uploadDirectory, path.basename(imageUrl)), { force: true });
};

module.exports = { imageUpload, saveUploadedImage, removeUploadedImage, getImageExtension };
