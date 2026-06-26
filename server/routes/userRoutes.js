import { Router } from "express";
import { getClients, getClientById, toggleUserStatus } from "../controllers/userController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = Router();

// Toutes les routes utilisateurs sont réservées à l'admin
router.use(authMiddleware, adminMiddleware);

router.get(  "/",              getClients);
router.get(  "/:id",           getClientById);
router.patch("/:id/status",    toggleUserStatus);

export default router;
