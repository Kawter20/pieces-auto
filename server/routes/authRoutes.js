import { Router } from "express";
import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register",         register);
router.post("/login",            login);
router.get(  "/me",               authMiddleware, getMe);
router.patch("/me",               authMiddleware, updateProfile);
router.patch("/password",         authMiddleware, changePassword);
router.post("/forgot-password",  forgotPassword);
router.post("/reset-password",   resetPassword);

export default router;
