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

// ── Routes admin (AVANT /:id/read) ───────────────────────────────────────────
router.get( "/admin/messages",               authMiddleware, adminMiddleware, getAllMessages);
router.get( "/admin/messages/:userId",       authMiddleware, adminMiddleware, getConversationWithUser);
router.post("/admin/messages/:userId/reply", authMiddleware, adminMiddleware, replyToUser);

// ── Routes client (connecté) ──────────────────────────────────────────────────
router.post("/",          authMiddleware, sendMessage);
router.get( "/",          authMiddleware, getMyMessages);
router.patch("/:id/read", authMiddleware, markAsRead);

export default router;