import multer from "multer";
import path from "path";
import fs from "fs";
import Upload from "../models/Upload.js";

const uploadDir = path.resolve("uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const fileFilter = (_req, file, cb) => {
  if (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) cb(null, true);
  else cb(new Error("Only JPG, PNG, WEBP and GIF images are allowed."));
};
export const uploadMiddleware = multer({
  storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 }
}).single("image");

export async function saveUpload(req, res) {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Please select an image." });
    const item = await Upload.create({
      user: req.user._id, filename: req.file.filename, originalName: req.file.originalname,
      path: `/uploads/${req.file.filename}`, mimetype: req.file.mimetype, size: req.file.size
    });
    res.status(201).json({ success: true, message: "Image uploaded successfully.", upload: item });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
}

export async function getUploads(req, res) {
  const uploads = await Upload.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, uploads });
}