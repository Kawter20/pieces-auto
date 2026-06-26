import { Message, User, Order } from "../models/index.js";

// ─── POST /api/messages ───────────────────────────────────────────────────────
// Utilisateur connecté — envoie un message à l'admin
export const sendMessage = async (req, res) => {
  try {
    const { content, relatedOrder } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Le contenu du message est requis." });
    }

    // Vérification de la commande liée si fournie
    if (relatedOrder) {
      const order = await Order.findById(relatedOrder);
      if (!order) {
        return res.status(404).json({ message: "Commande introuvable." });
      }
      // Un client ne peut lier qu'une de ses propres commandes
      if (
        req.user.role !== "admin" &&
        order.user.toString() !== req.user.id.toString()
      ) {
        return res.status(403).json({ message: "Cette commande ne vous appartient pas." });
      }
    }

    // Récupération de l'admin comme destinataire
    const admin = await User.findOne({ role: "admin" }).select("_id");

    const message = await Message.create({
      sender:       req.user.id,
      recipient:    admin?._id ?? null, // null si aucun admin trouvé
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
// Utilisateur connecté — récupère sa conversation (envoyés + reçus), triée par date
export const getMyMessages = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .populate("sender",       "firstName lastName email role")
      .populate("recipient",    "firstName lastName email role")
      .populate("relatedOrder", "status total createdAt")
      .sort({ createdAt: 1 }); // Ordre chronologique (fil de conversation)

    // Marquer les messages reçus comme lus automatiquement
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
// Admin — liste tous les messages groupés par client, avec compteur non-lus
export const getAllMessages = async (req, res) => {
  try {
    // Agrégation : un document par client avec son dernier message + non-lus
    const conversations = await Message.aggregate([
      // Exclure les messages envoyés par l'admin vers des clients
      // On veut les "fils" initiés par des clients
      {
        $match: { recipient: { $ne: null } },
      },
      {
        $sort: { createdAt: -1 },
      },
      // Grouper par client (sender ou recipient selon le sens)
      {
        $group: {
          _id: {
            $cond: {
              if: { $eq: ["$sender", null] },
              then: "$recipient",
              else: {
                // Le client est toujours celui qui n'est pas l'admin
                // On identifie via le champ "role" au lookup après
                $cond: {
                  if: { $gt: ["$sender", null] },
                  then: "$sender",
                  else: "$recipient",
                },
              },
            },
          },
          lastMessage:  { $first: "$$ROOT" },
          totalMessages:{ $sum: 1 },
          unreadCount:  {
            $sum: {
              $cond: [{ $eq: ["$read", false] }, 1, 0],
            },
          },
        },
      },
      { $sort: { "lastMessage.createdAt": -1 } },
    ]);

    // Populate des références après l'agrégation
    await Message.populate(conversations, [
      { path: "_id",                        model: "User",    select: "firstName lastName email phone" },
      { path: "lastMessage.sender",         model: "User",    select: "firstName lastName email role" },
      { path: "lastMessage.recipient",      model: "User",    select: "firstName lastName email role" },
      { path: "lastMessage.relatedOrder",   model: "Order",   select: "status total createdAt" },
    ]);

    return res.status(200).json({ conversations });
  } catch (error) {
    console.error("[getAllMessages]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── GET /api/admin/messages/:userId ─────────────────────────────────────────
// Admin — récupère la conversation complète avec un client spécifique
export const getConversationWithUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const client = await User.findById(userId).select("firstName lastName email phone");
    if (!client) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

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

    // Marquer les messages du client comme lus par l'admin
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
// Admin — répond à un client
export const replyToUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { content, relatedOrder } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Le contenu de la réponse est requis." });
    }

    const client = await User.findById(userId);
    if (!client) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    if (relatedOrder) {
      const order = await Order.findById(relatedOrder);
      if (!order) {
        return res.status(404).json({ message: "Commande introuvable." });
      }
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
// Marque un message comme lu — le destinataire uniquement
export const markAsRead = async (req, res) => {
  try {
    const msg = await Message.findById(req.params.id);

    if (!msg) {
      return res.status(404).json({ message: "Message introuvable." });
    }

    // Seul le destinataire peut marquer comme lu
    if (
      req.user.role !== "admin" &&
      msg.recipient?.toString() !== req.user.id.toString()
    ) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    if (msg.read) {
      return res.status(200).json({ message: "Message déjà marqué comme lu.", data: msg });
    }

    msg.read = true;
    await msg.save();

    return res.status(200).json({ message: "Message marqué comme lu.", data: msg });
  } catch (error) {
    console.error("[markAsRead]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};
