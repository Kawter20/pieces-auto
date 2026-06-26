import { Router } from "express";
import {
  getParts,
  getPartById,
  createPart,
  updatePart,
  deletePart,
} from "../controllers/partController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = Router();

// ── Routes publiques ──────────────────────────────────────────────────────────
// GET /api/parts?brand=&model=&category=&minPrice=&maxPrice=&availability=&search=&page=&limit=&sort=&order=
router.get("/",    getParts);
router.get("/:id", getPartById);

// ── Routes admin ──────────────────────────────────────────────────────────────
router.post(  "/",    authMiddleware, adminMiddleware, createPart);
router.put(   "/:id", authMiddleware, adminMiddleware, updatePart);
router.delete("/:id", authMiddleware, adminMiddleware, deletePart);

export default router;
