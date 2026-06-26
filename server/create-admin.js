/**
 * create-admin.js — Crée ou remet à jour le compte admin
 * Usage : node create-admin.js
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { User } from "./models/index.js";

dotenv.config();

const EMAIL    = "admin@pieces-auto.com"; // ← modifier si besoin
const PASSWORD = "admin123";              // ← modifier si besoin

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
