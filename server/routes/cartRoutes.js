import { Router } from "express";
import { getCart, upsertCartItem, removeCartItem } from "../controllers/cartController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

// Toutes les routes panier nécessitent d'être connecté
router.use(authMiddleware);

router.get(   "/",          getCart);
router.post(  "/",          upsertCartItem);
router.delete("/:partId",   removeCartItem);

export default router;
