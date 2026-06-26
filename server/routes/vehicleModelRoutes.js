import { Router } from "express";
import {
  createModel,
  updateModel,
  deleteModel,
} from "../controllers/vehicleModelController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = Router();

// GET /api/brands/:id/models est géré dans brandRoutes.js

// ── Routes admin ──────────────────────────────────────────────────────────────
router.post(  "/",    authMiddleware, adminMiddleware, createModel);
router.put(   "/:id", authMiddleware, adminMiddleware, updateModel);
router.delete("/:id", authMiddleware, adminMiddleware, deleteModel);

export default router;
