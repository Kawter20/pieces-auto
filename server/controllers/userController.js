import { User } from "../models/index.js";

// ─── GET /api/admin/users ─────────────────────────────────────────────────────
export const getClients = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter = { role: "client" };

    if (search?.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const parts = search.trim().split(/\s+/);

      if (parts.length >= 2) {
        filter.$or = [
          { firstName: new RegExp(parts[0], "i"), lastName: new RegExp(parts[1], "i") },
          { firstName: new RegExp(parts[1], "i"), lastName: new RegExp(parts[0], "i") },
          { email: regex },
          { phone: regex },
        ];
      } else {
        filter.$or = [
          { firstName: regex },
          { lastName:  regex },
          { email:     regex },
          { phone:     regex },
        ];
      }
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password -resetToken -resetTokenExpiry")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      users,
      pagination: {
        total,
        page:       Number(page),
        limit:      Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("[getClients]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── PATCH /api/admin/users/:id/status ───────────────────────────────────────
export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password -resetToken -resetTokenExpiry");

    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });

    if (user.role === "admin") {
      return res.status(400).json({ message: "Impossible de modifier le statut d'un compte admin." });
    }

    user.active = !user.active;
    await user.save();

    return res.status(200).json({
      message: `Compte ${user.active ? "activé" : "désactivé"} avec succès.`,
      user,
    });
  } catch (error) {
    console.error("[toggleUserStatus]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── GET /api/admin/users/:id ─────────────────────────────────────────────────
export const getClientById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password -resetToken -resetTokenExpiry");

    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });

    return res.status(200).json({ user });
  } catch (error) {
    console.error("[getClientById]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};