import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = Router();

// ── Routes client (connecté) ──────────────────────────────────────────────────
router.post("/",    authMiddleware, createOrder);
router.get( "/",    authMiddleware, getMyOrders);
router.get( "/:id", authMiddleware, getOrderById);

// ── Routes admin ──────────────────────────────────────────────────────────────
router.get(  "/admin/orders",            authMiddleware, adminMiddleware, getAllOrders);
router.patch("/admin/orders/:id/status", authMiddleware, adminMiddleware, updateOrderStatus);

export default router;
