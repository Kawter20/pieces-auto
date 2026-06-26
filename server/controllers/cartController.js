import { Cart, Part } from "../models/index.js";

// ─── GET /api/cart ────────────────────────────────────────────────────────────
// Utilisateur connecté — récupère son panier avec les détails des pièces
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate({
      path: "items.part",
      select: "name reference price stock availability images brand",
      populate: { path: "brand", select: "name logo" },
    });

    if (!cart) {
      return res.status(200).json({ cart: { items: [], total: 0 } });
    }

    // Calcul du total côté serveur (source de vérité)
    const total = cart.items.reduce((sum, item) => {
      const price = item.part?.price ?? 0;
      return sum + price * item.quantity;
    }, 0);

    return res.status(200).json({ cart, total });
  } catch (error) {
    console.error("[getCart]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── POST /api/cart ───────────────────────────────────────────────────────────
// Utilisateur connecté — ajoute ou met à jour la quantité d'un article
export const upsertCartItem = async (req, res) => {
  try {
    const { partId, quantity } = req.body;

    if (!partId) {
      return res.status(400).json({ message: "partId est requis." });
    }
    if (!quantity || Number(quantity) < 1) {
      return res.status(400).json({ message: "La quantité doit être au moins 1." });
    }

    // Vérification que la pièce existe et est disponible
    const part = await Part.findById(partId);
    if (!part) {
      return res.status(404).json({ message: "Pièce introuvable." });
    }
    if (part.availability === "rupture") {
      return res.status(400).json({ message: `"${part.name}" est en rupture de stock.` });
    }
    if (Number(quantity) > part.stock) {
      return res.status(400).json({
        message: `Stock insuffisant. Seulement ${part.stock} unité(s) disponible(s).`,
      });
    }

    // Upsert du panier : créer si inexistant, sinon mettre à jour
    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = await Cart.create({
        user: req.user.id,
        items: [{ part: partId, quantity: Number(quantity) }],
      });
    } else {
      const existingItem = cart.items.find(
        (item) => item.part.toString() === partId
      );

      if (existingItem) {
        existingItem.quantity = Number(quantity); // Remplace (pas d'addition)
      } else {
        cart.items.push({ part: partId, quantity: Number(quantity) });
      }

      await cart.save();
    }

    await cart.populate({
      path: "items.part",
      select: "name reference price stock availability images brand",
      populate: { path: "brand", select: "name logo" },
    });

    const total = cart.items.reduce((sum, item) => {
      return sum + (item.part?.price ?? 0) * item.quantity;
    }, 0);

    return res.status(200).json({ message: "Panier mis à jour.", cart, total });
  } catch (error) {
    console.error("[upsertCartItem]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── DELETE /api/cart/:partId ─────────────────────────────────────────────────
// Utilisateur connecté — retire un article du panier
export const removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ message: "Panier introuvable." });
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.part.toString() !== req.params.partId
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({ message: "Article introuvable dans le panier." });
    }

    await cart.save();

    await cart.populate({
      path: "items.part",
      select: "name reference price stock availability images brand",
      populate: { path: "brand", select: "name logo" },
    });

    const total = cart.items.reduce((sum, item) => {
      return sum + (item.part?.price ?? 0) * item.quantity;
    }, 0);

    return res.status(200).json({ message: "Article retiré du panier.", cart, total });
  } catch (error) {
    console.error("[removeCartItem]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};
