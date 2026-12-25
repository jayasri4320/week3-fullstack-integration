import { Router } from "express";
import auth from "../middleware/auth.js";
import { uploadMiddleware, saveUpload, getUploads } from "../controllers/uploadController.js";
const router = Router();
router.use(auth);
router.get("/", getUploads);
router.post("/", (req, res, next) => uploadMiddleware(req, res, (err) => {
  if (err) return res.status(400).json({ success: false, message: err.message });
  next();
}), saveUpload);
export default router;