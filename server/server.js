import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import vehicleModelRoutes from "./routes/vehicleModelRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import partRoutes from "./routes/partRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── CORS ─────────────────────────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://pieces-auto-1.onrender.com", // Remplace par l'URL de ton frontend si elle est différente
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Autorise les requêtes sans origine (Postman, tests, etc.)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origine non autorisée par CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Images statiques
app.use("/uploads", express.static("uploads"));

// ─── Route d'accueil ──────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "Bienvenue sur l'API Pieces Auto",
    health: "/api/health",
  });
});

// ─── Routes API ───────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/models", vehicleModelRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/parts", partRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/admin/users", userRoutes);
app.use("/api/upload", uploadRoutes);

// ─── Route de santé ───────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Serveur pieces-auto opérationnel",
    timestamp: new Date().toISOString(),
  });
});

// ─── Connexion MongoDB ────────────────────────────────────────────────
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connecté : ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Erreur MongoDB : ${error.message}`);
    process.exit(1);
  }
};

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  });
});