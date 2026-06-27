import { Router } from "express";
import { upload } from "../config/cloudinary.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", authMiddleware, upload.array("images", 5), (req, res) => {
  try {
    const urls = req.files.map((f) => f.path); // Cloudinary retourne l'URL complète
    return res.status(200).json({ urls });
  } catch (err) {
    return res.status(500).json({ message: "Erreur upload." });
  }
});

export default router;