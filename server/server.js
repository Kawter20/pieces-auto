import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes                            from "./routes/authRoutes.js";
import brandRoutes                           from "./routes/brandRoutes.js";
import vehicleModelRoutes                    from "./routes/vehicleModelRoutes.js";
import categoryRoutes                        from "./routes/categoryRoutes.js";
import partRoutes                            from "./routes/partRoutes.js";
import cartRoutes                            from "./routes/cartRoutes.js";
import orderRoutes                           from "./routes/orderRoutes.js";
import messageRoutes, { adminMessageRouter } from "./routes/messageRoutes.js";
import userRoutes                            from "./routes/userRoutes.js";
import uploadRoutes                          from "./routes/uploadRoutes.js";

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── CORS ──────────────────────────────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://pieces-auto-1.onrender.com",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Non autorisé par CORS"));
    },
    credentials: true,
  })
);

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Rate limiting (protection brute-force / spam) ────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                  // 10 tentatives max par IP sur cette fenêtre
  message: { message: "Trop de tentatives. Réessayez dans 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300, // limite générale plus large pour le reste de l'API
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);

// Images statiques
app.use("/uploads", express.static("uploads"));

// ─── Route d'accueil ──────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "API Pieces Auto opérationnelle",
    health:  "/api/health",
  });
});

// ─── Routes API ───────────────────────────────────────────────────────────
app.use("/api/auth",            authRoutes);
app.use("/api/brands",          brandRoutes);
app.use("/api/models",          vehicleModelRoutes);
app.use("/api/categories",      categoryRoutes);
app.use("/api/parts",           partRoutes);
app.use("/api/cart",            cartRoutes);
app.use("/api/orders",          orderRoutes);
app.use("/api/messages",        messageRoutes);
app.use("/api/admin/messages",  adminMessageRouter);  // ← CORRECTION : routes admin messages séparées
app.use("/api/admin/users",     userRoutes);
app.use("/api/upload",          uploadRoutes);

// ─── Route de santé ───────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    status:    "OK",
    message:   "Serveur pieces-auto opérationnel",
    timestamp: new Date().toISOString(),
    mongo:     mongoose.connection.readyState === 1 ? "connecté" : "déconnecté",
  });
});

// ─── Connexion MongoDB + démarrage ────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connecté");
    app.listen(PORT, () => console.log(`🚀 Serveur sur le port ${PORT}`));
  })
  .catch((err) => {
    console.error("❌ Erreur MongoDB :", err.message);
    process.exit(1);
  });