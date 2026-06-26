import { Router } from "express";
import upload from "../middleware/uploadMiddleware.js";
import { uploadImages } from "../controllers/uploadController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = Router();

// POST /api/upload — jusqu'à 5 images en une fois (champ "images")
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.array("images", 5),
  uploadImages
);

export default router;
