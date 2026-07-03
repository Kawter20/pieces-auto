import bcrypt   from "bcryptjs";
import jwt      from "jsonwebtoken";
import crypto   from "crypto";
import { User } from "../models/index.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const userPublicFields = (user) => ({
  _id:       user._id,
  firstName: user.firstName,
  lastName:  user.lastName,
  email:     user.email,
  phone:     user.phone,
  role:      user.role,
  address:   user.address,
  createdAt: user.createdAt,
});

// ─── POST /api/auth/register ──────────────────────────────────────────────────

export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, address } = req.body;

    if (!firstName || !lastName || !email || !phone || !password) {
      return res.status(400).json({ message: "Tous les champs obligatoires doivent être renseignés." });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "Un compte existe déjà avec cet email." });
    }

    const salt           = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      firstName: firstName.trim(),
      lastName:  lastName.trim(),
      email:     email.toLowerCase().trim(),
      phone:     phone.trim(),
      password:  hashedPassword,
      address:   address || {},
    });

    const token = generateToken(user);
    return res.status(201).json({ message: "Compte créé avec succès.", token, user: userPublicFields(user) });
  } catch (error) {
    console.error("[register]", error);
    return res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email et mot de passe requis." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    }

    if (user.active === false) {
      return res.status(403).json({ message: "Ce compte a été désactivé. Contactez l'administrateur." });
    }

    const token = generateToken(user);
    return res.status(200).json({ message: "Connexion réussie.", token, user: userPublicFields(user) });
  } catch (error) {
    console.error("[login]", error);
    return res.status(500).json({ message: "Erreur serveur lors de la connexion." });
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });
    return res.status(200).json({ user: userPublicFields(user) });
  } catch (error) {
    console.error("[getMe]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── PATCH /api/auth/me ───────────────────────────────────────────────────────
// Met à jour les informations personnelles du compte connecté

export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, address } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });

    if (firstName !== undefined) user.firstName = firstName.trim();
    if (lastName  !== undefined) user.lastName  = lastName.trim();
    if (phone     !== undefined) user.phone     = phone.trim();
    if (address   !== undefined) {
      user.address = {
        wilaya:  address.wilaya  ?? user.address?.wilaya  ?? "",
        commune: address.commune ?? user.address?.commune ?? "",
        details: address.details ?? user.address?.details ?? "",
      };
    }

    await user.save();

    return res.status(200).json({
      message: "Informations mises à jour.",
      user: userPublicFields(user),
    });
  } catch (error) {
    console.error("[updateProfile]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── PATCH /api/auth/password ─────────────────────────────────────────────────
// Change le mot de passe du compte connecté (ancien mot de passe requis)

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Ancien et nouveau mot de passe requis." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Le nouveau mot de passe doit contenir au moins 6 caractères." });
    }

    const user = await User.findById(req.user.id).select("+password");
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Ancien mot de passe incorrect." });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.status(200).json({ message: "Mot de passe changé avec succès." });
  } catch (error) {
    console.error("[changePassword]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── POST /api/auth/forgot-password ──────────────────────────────────────────

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({ message: "L'adresse e-mail est requise." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Réponse générique même si l'email n'existe pas (sécurité anti-énumération)
    if (!user) {
      return res.status(200).json({
        message: "Si cet email existe, un token de réinitialisation a été généré.",
      });
    }

    // Génération d'un token aléatoire 32 octets (hex = 64 caractères)
    const resetToken  = crypto.randomBytes(32).toString("hex");
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // +1h

    user.resetToken       = resetToken;
    user.resetTokenExpiry = resetExpiry;
    await user.save();

    // TODO: envoyer resetToken par EMAIL (ex: nodemailer, Resend, SendGrid...)
    // Construire un lien du type: https://pieces-auto-1.onrender.com/reset-password?token=${resetToken}
    // et l'envoyer à user.email. Ne JAMAIS renvoyer resetToken dans la réponse HTTP.
    //
    // En attendant d'avoir l'envoi d'email en place, ce log te permet de tester
    // manuellement en dev — il ne doit JAMAIS être laissé actif en production
    // (retire-le, ou conditionne-le à NODE_ENV !== "production").
    if (process.env.NODE_ENV !== "production") {
      console.log(`[forgot-password] Token pour ${user.email} : ${resetToken}`);
    }

    return res.status(200).json({
      message: "Si cet email existe, un lien de réinitialisation a été envoyé.",
    });
  } catch (error) {
    console.error("[forgotPassword]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── POST /api/auth/reset-password ───────────────────────────────────────────

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: "Token et nouveau mot de passe requis." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères." });
    }

    // Chercher l'utilisateur avec ce token non expiré
    const user = await User.findOne({
      resetToken:       token,
      resetTokenExpiry: { $gt: new Date() }, // token encore valide
    });

    if (!user) {
      return res.status(400).json({ message: "Token invalide ou expiré." });
    }

    // Hash du nouveau mot de passe
    const salt           = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    user.password         = hashedPassword;
    user.resetToken       = null;   // Invalider le token
    user.resetTokenExpiry = null;
    await user.save();

    return res.status(200).json({ message: "Mot de passe réinitialisé avec succès. Vous pouvez vous connecter." });
  } catch (error) {
    console.error("[resetPassword]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};