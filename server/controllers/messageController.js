import mongoose from "mongoose";
import { Message, User, Order } from "../models/index.js";

// ─── POST /api/messages ───────────────────────────────────────────────────────
export const sendMessage = async (req, res) => {
  try {
    const { content, relatedOrder } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Le contenu du message est requis." });
    }

    if (relatedOrder) {
      const order = await Order.findById(relatedOrder);
      if (!order) return res.status(404).json({ message: "Commande introuvable." });
      if (
        req.user.role !== "admin" &&
        order.user.toString() !== req.user.id.toString()
      ) {
        return res.status(403).json({ message: "Cette commande ne vous appartient pas." });
      }
    }

    const admin = await User.findOne({ role: "admin" }).select("_id");

    const message = await Message.create({
      sender:       req.user.id,
      recipient:    admin?._id ?? null,
      relatedOrder: relatedOrder || null,
      content:      content.trim(),
    });

    await message.populate([
      { path: "sender",       select: "firstName lastName email role" },
      { path: "recipient",    select: "firstName lastName email role" },
      { path: "relatedOrder", select: "status total createdAt" },
    ]);

    return res.status(201).json({ message: "Message envoyé.", data: message });
  } catch (error) {
    console.error("[sendMessage]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── GET /api/messages ────────────────────────────────────────────────────────
export const getMyMessages = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .populate("sender",       "firstName lastName email role")
      .populate("recipient",    "firstName lastName email role")
      .populate("relatedOrder", "status total createdAt")
      .sort({ createdAt: 1 });

    await Message.updateMany(
      { recipient: userId, read: false },
      { $set: { read: true } }
    );

    return res.status(200).json({ messages });
  } catch (error) {
    console.error("[getMyMessages]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── GET /api/admin/messages ──────────────────────────────────────────────────
// CORRECTION : on groupe toujours par le CLIENT (non-admin), pas par le sender
export const getAllMessages = async (req, res) => {
  try {
    // Récupérer l'ID de l'admin connecté pour l'exclure du groupement
    const adminId = new mongoose.Types.ObjectId(req.user.id);

    const conversations = await Message.aggregate([
      // Prendre tous les messages où l'admin est impliqué (sender ou recipient)
      {
        $match: {
          $or: [
            { sender: adminId },
            { recipient: adminId },
          ],
        },
      },
      { $sort: { createdAt: -1 } },
      // Identifier l'ID du CLIENT dans chaque message
      // Le client = celui qui n'est pas l'admin
      {
        $addFields: {
          clientId: {
            $cond: {
              if: { $eq: ["$sender", adminId] },
              then: "$recipient",   // admin a envoyé → le client est le recipient
              else: "$sender",      // client a envoyé → le client est le sender
            },
          },
        },
      },
      // Grouper par clientId
      {
        $group: {
          _id:           "$clientId",
          lastMessage:   { $first: "$$ROOT" },
          totalMessages: { $sum: 1 },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ["$read", false] }, { $eq: ["$recipient", adminId] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      // Exclure les conversations sans client identifié
      { $match: { _id: { $ne: null } } },
      { $sort: { "lastMessage.createdAt": -1 } },
    ]);

    // Populate après agrégation
    await Message.populate(conversations, [
      { path: "_id",                      model: "User",  select: "firstName lastName email phone" },
      { path: "lastMessage.sender",       model: "User",  select: "firstName lastName email role" },
      { path: "lastMessage.recipient",    model: "User",  select: "firstName lastName email role" },
      { path: "lastMessage.relatedOrder", model: "Order", select: "status total createdAt" },
    ]);

    return res.status(200).json({ conversations });
  } catch (error) {
    console.error("[getAllMessages]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── GET /api/admin/messages/:userId ─────────────────────────────────────────
export const getConversationWithUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const client = await User.findById(userId).select("firstName lastName email phone");
    if (!client) return res.status(404).json({ message: "Utilisateur introuvable." });

    const messages = await Message.find({
      $or: [
        { sender: userId },
        { recipient: userId },
      ],
    })
      .populate("sender",       "firstName lastName email role")
      .populate("recipient",    "firstName lastName email role")
      .populate("relatedOrder", "status total createdAt")
      .sort({ createdAt: 1 });

    // Marquer comme lus les messages du client non lus
    await Message.updateMany(
      { sender: userId, read: false },
      { $set: { read: true } }
    );

    return res.status(200).json({ client, messages });
  } catch (error) {
    console.error("[getConversationWithUser]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── POST /api/admin/messages/:userId/reply ───────────────────────────────────
export const replyToUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { content, relatedOrder } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Le contenu de la réponse est requis." });
    }

    const client = await User.findById(userId);
    if (!client) return res.status(404).json({ message: "Utilisateur introuvable." });

    if (relatedOrder) {
      const order = await Order.findById(relatedOrder);
      if (!order) return res.status(404).json({ message: "Commande introuvable." });
    }

    const reply = await Message.create({
      sender:       req.user.id,
      recipient:    userId,
      relatedOrder: relatedOrder || null,
      content:      content.trim(),
    });

    await reply.populate([
      { path: "sender",       select: "firstName lastName email role" },
      { path: "recipient",    select: "firstName lastName email role" },
      { path: "relatedOrder", select: "status total createdAt" },
    ]);

    return res.status(201).json({ message: "Réponse envoyée.", data: reply });
  } catch (error) {
    console.error("[replyToUser]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── PATCH /api/messages/:id/read ────────────────────────────────────────────
export const markAsRead = async (req, res) => {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: "Message introuvable." });

    if (
      req.user.role !== "admin" &&
      msg.recipient?.toString() !== req.user.id.toString()
    ) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    if (msg.read) {
      return res.status(200).json({ message: "Déjà lu.", data: msg });
    }

    msg.read = true;
    await msg.save();

    return res.status(200).json({ message: "Message marqué comme lu.", data: msg });
  } catch (error) {
    console.error("[markAsRead]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};