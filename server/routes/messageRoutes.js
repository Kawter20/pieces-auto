import { Router } from "express";
import {
  sendMessage,
  getMyMessages,
  getAllMessages,
  getConversationWithUser,
  replyToUser,
  markAsRead,
} from "../controllers/messageController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = Router();

// ── Routes client (montées sur /api/messages) ──────────────────────────────
router.post("/",           authMiddleware, sendMessage);
router.get("/",            authMiddleware, getMyMessages);
router.patch("/:id/read",  authMiddleware, markAsRead);

export default router;

// ── Routes admin — exportées séparément pour être montées sur /api/admin ───
export const adminMessageRouter = Router();

adminMessageRouter.get("/",                   authMiddleware, adminMiddleware, getAllMessages);
adminMessageRouter.get("/:userId",            authMiddleware, adminMiddleware, getConversationWithUser);
adminMessageRouter.post("/:userId/reply",     authMiddleware, adminMiddleware, replyToUser);