import { Router } from "express";
import {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} from "../controllers/brandController.js";
import { getModelsByBrand } from "../controllers/vehicleModelController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = Router();

// ── Routes publiques ──────────────────────────────────────────────────────────
router.get("/",           getBrands);
router.get("/:id",        getBrandById);
router.get("/:id/models", getModelsByBrand);

// ── Routes admin ──────────────────────────────────────────────────────────────
router.post(  "/",    authMiddleware, adminMiddleware, createBrand);
router.put(   "/:id", authMiddleware, adminMiddleware, updateBrand);
router.delete("/:id", authMiddleware, adminMiddleware, deleteBrand);

export default router;
