/**
 * create-admin.js — Crée ou remet à jour le compte admin
 * Usage : node create-admin.js
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { User } from "./models/index.js";

dotenv.config();

// ⚠ Ne JAMAIS committer de vrais identifiants ici.
// Passe-les en variables d'environnement au moment de l'exécution :
//   ADMIN_EMAIL=toi@example.com ADMIN_PASSWORD='UnMotDePasseFort!42' node create-admin.js
const EMAIL    = process.env.ADMIN_EMAIL;
const PASSWORD = process.env.ADMIN_PASSWORD;

if (!EMAIL || !PASSWORD) {
  console.error("❌ Définis ADMIN_EMAIL et ADMIN_PASSWORD dans l'environnement avant de lancer ce script.");
  process.exit(1);
}
if (PASSWORD.length < 10) {
  console.error("❌ ADMIN_PASSWORD doit contenir au moins 10 caractères.");
  process.exit(1);
}

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB connecté");

  const hash = await bcrypt.hash(PASSWORD, 12);

  const admin = await User.findOneAndUpdate(
    { email: EMAIL },
    {
      firstName: "Admin",
      lastName:  "Pièces Auto",
      email:     EMAIL,
      phone:     "0555000000",
      password:  hash,
      role:      "admin",
      active:    true,
      resetToken:       null,
      resetTokenExpiry: null,
    },
    { upsert: true, new: true }
  );

  console.log(`\n✅ Admin prêt :`);
  console.log(`   Email    : ${admin.email}`);
  console.log(`   Password : ${PASSWORD}`);
  console.log(`   Rôle     : ${admin.role}\n`);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Erreur :", err.message);
  process.exit(1);
});